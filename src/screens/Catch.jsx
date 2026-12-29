// The friend's first screen: what was saved for you, and one button.
import { moveById } from '../data/moves.js'
import { sampleEvents } from '../data/sample.js'
import { setSize, today, totalReps } from '../lib/plan.js'
import Words from '../parts/Words.jsx'
import Figure from '../parts/Figure.jsx'
import Counter from '../parts/Counter.jsx'

export default function Catch({ app, from, cover, preview, sample }) {
  const { crew, shown, go } = app
  const who = sample ? 'sample-riya' : from.who
  const source = sample ? sampleEvents(today()) : crew.events
  const last = source.filter((e) => e.who === who).at(-1)
  const name = (sample ? 'Riya' : from.name || last?.name) || 'A friend'
  const move = moveById(cover?.move ?? last?.move ?? 'arms')
  const n = cover?.n ?? Math.min(last?.n ?? setSize('some', move.base), move.base)

  return (
    <div className="catch">
      <p className="from">{sample ? 'Sample friend' : preview ? 'This is what they see' : 'Tag, you are it'}</p>
      <Words text={cover ? `${name} needs cover.` : last ? `${name} saved ${n} for you.` : `${name} wants you on the trail.`} className="huge" />
      <div className="hero">
        <Figure move={move.id} />
        <div className="hero-number">
          <Counter value={n} />
          <p>{move.name.toLowerCase()}<br />about a minute</p>
        </div>
      </div>
      <p className="lead">Your crew has moved {totalReps(shown)} reps together. Nobody sees you do yours.</p>
      <div className="actions">
        {preview ? (
          <button className="cta" onClick={() => go({ name: 'today' })}>Got it</button>
        ) : (
          <>
            <button className="cta" onClick={() => go({ name: 'play', move: move.id, n, cover: !!cover }, true)}>Do my {n}</button>
            <button className="ghost" onClick={() => go({ name: 'today' })}>Not today</button>
          </>
        )}
      </div>
    </div>
  )
}
