import { firsts, lastDay, today, totalReps } from '../lib/plan.js'
import Words from '../parts/Words.jsx'
import Counter from '../parts/Counter.jsx'
import Trail, { colorMap } from '../parts/Trail.jsx'

export function TrailScreen({ app }) {
  return (
    <>
      <Words text="Every rep moves you." />
      <div className="total">
        <Counter value={totalReps(app.shown)} />
        <p>reps, together{!app.hasFriends && <><br />(includes sample friends)</>}</p>
      </div>
      <Trail events={app.shown} />
    </>
  )
}

const seen = (day) => {
  const ago = today() - day
  return ago <= 0 ? 'moved today' : ago === 1 ? 'moved yesterday' : ago < 3 ? 'resting' : 'their spot is saved'
}

export function CrewScreen({ app }) {
  const { shown, me } = app
  const color = colorMap(shown)
  // Ordered by who moved last, never by who did the most.
  const people = [...new Set([...shown].reverse().map((e) => e.who))]
  return (
    <>
      <Words text="Your crew." />
      <ul className="crew">
        {people.map((who) => {
          const last = shown.filter((e) => e.who === who).at(-1)
          return (
            <li key={who}>
              <i style={{ background: color(who) }} />
              <b>{who === me.id ? 'You' : last.name || 'A friend'}</b>
              {who.startsWith('sample-') && <em>sample</em>}
              <span>{seen(lastDay(shown, who))}</span>
            </li>
          )
        })}
      </ul>
      <p className="lead">No ranking here. A friend who did 3 moved the crew too.</p>
      <div className="actions">
        <button className="cta" onClick={() => app.tag({ text: `${me.name || 'Your friend'} wants you on the trail. One tiny set, about a minute.` })}>Invite a friend</button>
        <button className="ghost" onClick={app.card}>Make our picture</button>
      </div>
    </>
  )
}

const ALL_FIRSTS = ['First set', 'Ten reps', 'First crew move', 'First comeback']

export function MeScreen({ app }) {
  const { me, crew, state } = app
  const mine = crew.events.filter((e) => e.who === me.id)
  const got = firsts(crew.events, me.id)
  const days = new Set(mine.map((e) => e.day)).size
  return (
    <>
      <Words text="Look what changed." />
      <div className="total">
        <Counter value={totalReps(mine)} />
        <p>your reps.<br />On {days} {days === 1 ? 'day' : 'days'}.</p>
      </div>
      <ul className="firsts">
        {ALL_FIRSTS.map((f) => <li key={f} className={got.includes(f) ? 'got' : ''}>{f}</li>)}
      </ul>
      <label className="name">
        Nickname
        <input value={me.name} maxLength="16" placeholder="Nickname" autoComplete="off" onChange={(e) => app.rename(e.target.value)} />
      </label>
      <label className="switch">
        <input type="checkbox" checked={state.sound} onChange={(e) => app.setSound(e.target.checked)} /> Rep sounds
      </label>
      {state.account && (
        <>
          <p className="lead">Signed in as <b>{state.account.username}</b>. To use this history on another phone, copy your restore code. Anyone who has it can use your account.</p>
          <button className="ghost" onClick={app.copyCode}>Copy my restore code</button>
        </>
      )}
      <p className="fine">{state.account ? 'No email or password: your username and history are stored on our server, and crew names and sets also travel in links you send.' : 'No account: your data stays in this browser, and travels only in links you send.'} Set sizes come from simple rules, not AI. TagRep is not medical advice.</p>
      <button className="link" onClick={() => confirm('Erase your reps, crew and username for good?') && app.reset()}>Erase my data</button>
    </>
  )
}
