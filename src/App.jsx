// The whole app: what is saved, which screen is showing, and what a finished set does.
import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { BarChart3, Home, User, Users } from 'lucide-react'
import { load, save, newId } from './lib/store.js'
import { decode, encode, merge } from './lib/link.js'
import { moveById } from './data/moves.js'
import { isComeback, today, totalReps } from './lib/plan.js'
import { share } from './lib/fx.js'
import { shareCard } from './lib/card.js'
import { sampleEvents } from './data/sample.js'
import { API, call } from './lib/cloud.js'
import Start from './screens/Start.jsx'
import PhoneFrame from './parts/PhoneFrame.jsx'
import Today from './screens/Today.jsx'
import Play from './screens/Play.jsx'
import Done from './screens/Done.jsx'
import Catch from './screens/Catch.jsx'
import { TrailScreen, CrewScreen, MeScreen } from './screens/Tabs.jsx'

// Anyone can edit a link, so only a known move and a sensible number get through.
const askedCover = (move, n) =>
  moveById(move) && Number.isInteger(n) && n > 0 ? { move, n: Math.min(n, moveById(move).base) } : null

// A refresh must not lose "saved for you": the link is wiped from the address bar once read.
const savedCatch = () => {
  try { return JSON.parse(sessionStorage.getItem('catch')) } catch { return null }
}

const TABS = [['today', 'Today', Home], ['trail', 'Trail', BarChart3], ['crew', 'Crew', Users], ['me', 'Me', User]]

export default function App() {
  const [state, setState] = useState(load)
  const [screen, setScreen] = useState(() => savedCatch() ?? { name: 'today' })
  const [toast, setToast] = useState('')
  const wipe = useRef()
  const { me, crew, account, sound } = state
  // the name is asked before the home screens; someone opening a friend's link does their set first
  const needName = !!API && !account && !['catch', 'play', 'done'].includes(screen.name)

  // Saved under the username on the server. The server merges, so sets from another phone come back here.
  useEffect(() => {
    if (!API || !account) return
    const t = setTimeout(async () => {
      try {
        const saved = await call('sync', account, { me, crew, sound })
        setState((s) => {
          const all = merge(saved.crew, s.crew)
          return all.events.length === s.crew.events.length ? s : { ...s, crew: all }
        })
      } catch { /* offline: kept in this browser, sent with the next change */ }
    }, 600)
    return () => clearTimeout(t)
  }, [account, me, crew, sound])

  useEffect(() => save(state), [state])
  useEffect(() => {
    try {
      if (screen.name === 'catch' && screen.from) sessionStorage.setItem('catch', JSON.stringify(screen))
      else sessionStorage.removeItem('catch')
    } catch { /* storage blocked: a refresh just goes home */ }
  }, [screen])

  // Opened from a friend's link: merge their crew into ours and show what they saved for us.
  useEffect(() => {
    const read = async () => {
      const params = new URLSearchParams(location.hash.slice(1))
      const incoming = await decode(params.get('c'))
      if (location.hash) history.replaceState(null, '', location.pathname + location.search)
      if (!incoming) return
      setState((s) => ({ ...s, crew: merge(s.crew, incoming) }))
      setScreen({
        name: 'catch',
        from: { who: (params.get('f') ?? '').slice(0, 24), name: (params.get('fn') ?? '').slice(0, 16) },
        cover: askedCover(params.get('cover'), Number(params.get('n'))),
      })
    }
    read()
    addEventListener('hashchange', read)
    return () => removeEventListener('hashchange', read)
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(t)
  }, [toast])

  // A lime wave covers the screen, we swap what is underneath, then it drains away.
  const go = (next, wave = false) => {
    if (!wave || matchMedia('(prefers-reduced-motion: reduce)').matches) return setScreen(next)
    gsap.timeline()
      .set(wipe.current, { display: 'block' })
      .fromTo(wipe.current, { clipPath: 'circle(0% at 50% 92%)' }, { clipPath: 'circle(140% at 50% 92%)', duration: 0.45, ease: 'power3.in' })
      .add(() => setScreen(next))
      .to(wipe.current, { clipPath: 'circle(0% at 50% 0%)', duration: 0.55, ease: 'expo.out' })
      .set(wipe.current, { display: 'none' })
  }

  // Until a real friend joins, sample friends fill the crew. They are never put into your link.
  const hasFriends = crew.events.some((e) => e.who !== me.id)
  const shown = hasFriends ? crew.events : [...sampleEvents(today()), ...crew.events]

  const finish = ({ move, n, cover }) => {
    const kind = cover ? 'cover' : isComeback(crew.events, me.id) ? 'back' : 'set'
    const event = { id: newId(), who: me.id, name: me.name, move, n, day: today(), kind }
    setState((s) => ({ ...s, crew: merge(s.crew, { ...s.crew, events: [event] }) }))
    go({ name: 'done', event }, true)
  }

  const tag = async ({ cover, text } = {}) => {
    const events = crew.events.map((e) => (e.who === me.id ? { ...e, name: me.name } : e))
    const params = new URLSearchParams({ c: await encode({ ...crew, events }), f: me.id, fn: me.name })
    if (cover) {
      // a cover request carries the exact set being asked for
      params.set('cover', cover.move)
      params.set('n', cover.n)
    }
    const result = await share(text, `${location.origin}${location.pathname}#${params}`)
    setToast(result === 'copied' ? 'Link copied. Paste it to a friend.' : result === 'failed' ? 'Could not share. Try again.' : '')
  }

  const card = async () => {
    const moved = shown.filter((e) => e.day === today())
    if (!moved.length) return setToast('Nobody has moved yet today. Be the first.')
    const names = [...new Set(moved.map((e) => e.who))].map((who) => (who === me.id ? me.name || 'Me' : moved.find((e) => e.who === who).name || 'A friend'))
    setToast(await shareCard({ names, total: totalReps(shown), sample: !hasFriends }))
  }

  const join = async (account, restoring) => {
    if (restoring) {
      const saved = await call('sync', account)
      setState((s) => ({ ...s, account, me: saved.me, crew: merge(s.crew, saved.crew), sound: saved.sound !== false }))
    } else {
      const next = { ...me, name: me.name || account.username }
      await call('claim', account, { me: next, crew, sound })
      setState((s) => ({ ...s, account, me: next }))
    }
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(`${account.username}.${account.secret}`)
      setToast('Restore code copied. Keep it private.')
    } catch {
      setToast('Could not copy. Try again.')
    }
  }

  const reset = async () => {
    try {
      if (API && account) await call('delete', account)
    } catch (e) {
      if (e.status !== 403) return setToast('Could not reach the server. Nothing was erased.')
    }
    localStorage.removeItem('tagrep')
    location.reload()
  }

  const app = {
    join, copyCode, reset,
    state, me, crew, shown, hasFriends, go, finish, tag, card, toast: setToast,
    rename: (name) => setState((s) => ({ ...s, me: { ...s.me, name: name.slice(0, 16) } })),
    setSound: (sound) => setState((s) => ({ ...s, sound })),
  }

  const full = screen.name === 'play' || screen.name === 'done' || screen.name === 'catch'
  return (
    <PhoneFrame>
      <div className="screen" key={needName ? 'start' : screen.name}>
        {needName ? <Start app={app} /> : <>
        {screen.name === 'today' && <Today app={app} />}
        {screen.name === 'play' && <Play app={app} {...screen} />}
        {screen.name === 'done' && <Done app={app} {...screen} />}
        {screen.name === 'catch' && <Catch app={app} {...screen} />}
        {screen.name === 'trail' && <TrailScreen app={app} />}
        {screen.name === 'crew' && <CrewScreen app={app} />}
        {screen.name === 'me' && <MeScreen app={app} />}
        </>}
      </div>
      {!full && !needName && (
        <nav className="bar" aria-label="Main">
          {TABS.map(([name, label, Icon]) => (
            <button key={name} className={screen.name === name ? 'on' : ''} aria-current={screen.name === name ? 'page' : undefined} onClick={() => go({ name })}>
              <Icon size={21} strokeWidth={2.2} aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      )}
      <div className="wipe" ref={wipe} aria-hidden="true" />
      {toast && <p className="toast" role="status">{toast}</p>}
    </PhoneFrame>
  )
}
