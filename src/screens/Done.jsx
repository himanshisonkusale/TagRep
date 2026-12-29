import { moveById } from '../data/moves.js'
import { totalReps } from '../lib/plan.js'
import Words from '../parts/Words.jsx'
import Counter from '../parts/Counter.jsx'
import Burst from '../parts/Burst.jsx'

export default function Done({ app, event }) {
  const { me, shown, go } = app
  const move = moveById(event.move)
  const headline = event.kind === 'cover' ? 'You carried them.' : event.kind === 'back' ? 'You are back.' : 'That counts.'
  const text = `${me.name || 'Your friend'} did ${event.n} ${move.name.toLowerCase()} and saved some for you. About a minute, nobody watches.`

  return (
    <div className="done">
      <Burst />
      <Words text={headline} className="huge" />
      <div className="gain">
        <Counter value={event.n} />
        <p>reps added to the trail.<br />The crew is at <b>{totalReps(shown)}</b>.</p>
      </div>
      <label className="name">
        What should your friends call you?
        <input value={me.name} maxLength="16" placeholder="Nickname" autoComplete="off" onChange={(e) => app.rename(e.target.value)} />
      </label>
      <div className="actions">
        <button className="cta" onClick={() => app.tag({ text })}>Tag a friend</button>
        <button className="ghost" onClick={() => go({ name: 'catch', preview: true, from: { who: me.id, name: me.name } })}>See what your friend sees</button>
        <div className="links">
          <button className="link" onClick={app.card}>Make our picture</button>
          <button className="link" onClick={() => go({ name: 'trail' })}>Look at the trail</button>
        </div>
      </div>
    </div>
  )
}
