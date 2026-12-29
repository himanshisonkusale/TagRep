import { lazy, Suspense, useRef, useState } from 'react'
import { Camera as CameraIcon, Volume2, VolumeX, X } from 'lucide-react'
import { moveById } from '../data/moves.js'
import { shrink } from '../lib/plan.js'
import { blip, buzz } from '../lib/fx.js'
import Counter from '../parts/Counter.jsx'
import Figure from '../parts/Figure.jsx'

const Camera = lazy(() => import('../parts/Camera.jsx'))

export default function Play({ app, move: moveId, n, cover }) {
  const move = moveById(moveId)
  const [target, setTarget] = useState(n)
  const [count, setCount] = useState(0)
  const [camera, setCamera] = useState(false)
  const done = useRef(false)
  const sound = app.state.sound

  // a set can only be saved once
  const complete = (reps) => {
    if (done.current) return
    done.current = true
    app.finish({ move: moveId, n: reps, cover })
  }

  const rep = () => {
    if (count >= target) return
    const next = count + 1
    setCount(next)
    buzz()
    if (sound) blip(count)
    if (next >= target) setTimeout(() => complete(next), 320)
  }

  const smaller = () => {
    const small = shrink(target)
    setTarget(Math.max(small, count))
    if (count >= small) complete(count)
  }

  return (
    <div className="play" style={{ '--p': count / target }}>
      <header className="top">
        <button className="icon" aria-label="Stop and go back" onClick={() => app.go({ name: 'today' })}><X /></button>
        <button className="icon" aria-label={sound ? 'Sound off' : 'Sound on'} onClick={() => app.setSound(!sound)}>{sound ? <Volume2 /> : <VolumeX />}</button>
      </header>
      <h1>{move.name}</h1>
      <p className="lead">{move.cue}</p>
      {camera ? (
        <Suspense fallback={<p className="lead">Loading the camera counter…</p>}>
          <Camera move={moveId} onRep={rep} />
        </Suspense>
      ) : (
        <Figure move={moveId} />
      )}
      {move.camera && (
        <button className="chip" aria-pressed={camera} onClick={() => setCamera(!camera)}>
          <CameraIcon size={18} aria-hidden="true" /> {camera ? 'Turn camera off' : 'Count with camera'}
        </button>
      )}
      <span className="flash" key={count} aria-hidden="true" />
      <button className="tap" onClick={rep} aria-label={`Count one rep. ${count} of ${target} done`}>
        <Counter value={count} />
        <span>of {target} · {camera ? 'camera or tap' : 'tap after each one'}</span>
      </button>
      <button className="ghost" onClick={smaller} disabled={target <= 1}>Make it smaller</button>
      <p className="fine">Go at your own pace. Stop if something hurts.</p>
    </div>
  )
}
