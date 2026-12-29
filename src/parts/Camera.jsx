// The AI part: a pose model finds your joints on this device and lib/reps.js counts from them.
// Loaded only when someone asks for the camera.
import { useEffect, useRef, useState } from 'react'
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision'
import { createCounter } from '../lib/reps.js'

const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]]
const HELP = { arms: 'Stand back until your head, arms and raised hands fit.', sit: 'Turn side-on so your whole body and the chair fit.' }

export default function Camera({ move, onRep }) {
  const video = useRef()
  const canvas = useRef()
  const rep = useRef(onRep)
  rep.current = onRep
  const [status, setStatus] = useState('Getting the camera ready. The first time takes a few seconds.')

  useEffect(() => {
    let stream, model, frame
    let stopped = false
    const counter = createCounter(move)
    const base = new URL('./mediapipe/', location.href).href

    const start = async () => {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      const files = await FilesetResolver.forVisionTasks(base + 'wasm')
      model = await PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: base + 'pose_landmarker_lite.task' }, runningMode: 'VIDEO' })
      if (stopped) return cleanup()
      video.current.srcObject = stream
      await video.current.play()
      loop()
    }

    let lastTime = -1
    const loop = () => {
      frame = requestAnimationFrame(loop)
      const v = video.current
      if (!v?.videoWidth || v.currentTime === lastTime) return
      lastTime = v.currentTime
      const points = model.detectForVideo(v, performance.now()).landmarks[0]
      const ratio = v.videoWidth / v.videoHeight
      const before = counter.count
      counter.push(points?.map((p) => ({ x: p.x * ratio, y: p.y, visibility: p.visibility })))
      if (counter.count > before) rep.current()
      setStatus(counter.seen ? 'I can see you. Go when ready.' : HELP[move])
      draw(v, points)
    }

    const draw = (v, points) => {
      const c = canvas.current
      c.width = v.videoWidth
      c.height = v.videoHeight
      const g = c.getContext('2d')
      if (!points) return
      g.strokeStyle = '#B7FF00'
      g.lineWidth = c.width / 70
      g.lineCap = 'round'
      for (const [a, b] of BONES) {
        if (points[a].visibility < 0.5 || points[b].visibility < 0.5) continue
        g.beginPath()
        g.moveTo(points[a].x * c.width, points[a].y * c.height)
        g.lineTo(points[b].x * c.width, points[b].y * c.height)
        g.stroke()
      }
    }

    const cleanup = () => {
      cancelAnimationFrame(frame)
      stream?.getTracks().forEach((t) => t.stop())
      model?.close()
      model = stream = undefined
    }

    start().catch((e) => {
      cleanup()
      setStatus(e.name === 'NotAllowedError' ? 'Camera not allowed. Tap the circle to count instead.' : 'The camera did not start. Tap the circle to count instead.')
    })
    return () => { stopped = true; cleanup() }
  }, [move])

  return (
    <div className="camera">
      <div className="camera-view">
        <video ref={video} muted playsInline />
        <canvas ref={canvas} />
      </div>
      <p role="status">{status}</p>
      <p className="fine">Video is processed on your phone and never uploaded.</p>
    </div>
  )
}
