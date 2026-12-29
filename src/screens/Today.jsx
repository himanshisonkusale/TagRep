import { useState } from 'react'
import { MOVES, moveById } from '../data/moves.js'
import { isComeback, setSize, today } from '../lib/plan.js'
import Words from '../parts/Words.jsx'
import Counter from '../parts/Counter.jsx'
import Figure from '../parts/Figure.jsx'

const ENERGY = [['low', 'Barely any'], ['some', 'Some'], ['full', 'Full']]

export default function Today({ app }) {
  const { me, crew, hasFriends, go } = app
  const comeback = isComeback(crew.events, me.id)
  const [energy, setEnergy] = useState('some')
  const [moveId, setMove] = useState('arms')
  const [resting, setResting] = useState(false)
  const move = moveById(moveId)
  const n = setSize(energy, move.base, comeback)
  const index = MOVES.findIndex((m) => m.id === moveId)
  const movedToday = crew.events.some((e) => e.who === me.id && e.day === today())

  return (
    <>
      <header className="top">
        <span className="logo">Tag<b>Rep</b></span>
        {!hasFriends && <button className="pill" onClick={() => go({ name: 'catch', sample: true })}>Riya tagged you · sample</button>}
      </header>

      <Words text={comeback ? 'Your spot is saved.' : movedToday ? 'One more, if you like.' : 'One small step today.'} />
      {comeback && <p className="lead">Good to see you. Today is tiny on purpose.</p>}

      <div className={comeback ? 'hero back' : 'hero'}>
        <Figure move={moveId} />
        <div className="hero-number">
          <Counter value={n} />
          <p>{move.name.toLowerCase()}<br />is enough</p>
        </div>
      </div>

      <div className="arc" role="radiogroup" aria-label="Pick a move">
        {MOVES.map((m, i) => (
          <button key={m.id} role="radio" aria-checked={m.id === moveId} style={{ '--d': ((i - index + 9) % MOVES.length) - 3 }} onClick={() => setMove(m.id)}>
            {m.name}
          </button>
        ))}
      </div>

      {!comeback && (
        <fieldset className="dial">
          <legend>How much have you got today?</legend>
          {ENERGY.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={energy === key} onClick={() => setEnergy(key)}>{label}</button>
          ))}
        </fieldset>
      )}

      {resting ? (
        <div className="rest">
          <p>That is fine. Nothing is lost. Want a friend to carry this one?</p>
          <button className="cta" onClick={() => app.tag({ cover: { move: moveId, n }, text: `${me.name || 'Your friend'} is low today. Can you carry ${n} ${move.name.toLowerCase()} for the crew?` })}>Ask for cover</button>
          <button className="ghost" onClick={() => setResting(false)}>Actually, I can</button>
        </div>
      ) : (
        <div className="actions">
          <button className="cta" onClick={() => go({ name: 'play', move: moveId, n }, true)}>Start</button>
          <button className="ghost" onClick={() => setResting(true)}>Not today</button>
        </div>
      )}
    </>
  )
}
