// A looping line figure for each move: two poses, smoothly blended.
import { useEffect, useRef } from 'react'

// head, neck, hip, left elbow, left hand, right elbow, right hand, left knee, left foot, right knee, right foot
const STAND = [[100, 34], [100, 56], [100, 110], [80, 82], [74, 108], [120, 82], [126, 108], [90, 145], [86, 182], [110, 145], [114, 182]]
const pose = (changes) => STAND.map((p, i) => changes[i] ?? p)

const POSES = {
  arms: [STAND, pose({ 3: [74, 40], 4: [84, 12], 5: [126, 40], 6: [116, 12] })],
  sit: [
    [[86, 62], [88, 82], [70, 132], [106, 102], [128, 102], [106, 108], [130, 110], [116, 136], [112, 182], [120, 140], [120, 182]],
    [[100, 34], [100, 56], [100, 110], [118, 80], [138, 84], [118, 86], [140, 90], [100, 145], [112, 182], [104, 145], [120, 182]],
  ],
  wall: [
    [[112, 44], [106, 64], [84, 112], [128, 80], [152, 66], [130, 86], [152, 74], [70, 146], [56, 182], [76, 146], [64, 182]],
    [[136, 54], [128, 72], [96, 116], [120, 102], [152, 66], [122, 108], [152, 74], [76, 148], [56, 182], [82, 148], [64, 182]],
  ],
  march: [pose({ 7: [76, 118], 8: [80, 152], 4: [70, 100] }), pose({ 9: [124, 118], 10: [120, 152], 6: [130, 100] })],
  calf: [STAND, STAND.map(([x, y], i) => [x, i === 8 || i === 10 ? y : y - 14])],
  roll: [pose({ 1: [100, 50], 3: [82, 70], 4: [74, 96], 5: [118, 70], 6: [126, 96] }), pose({ 1: [100, 62], 3: [78, 92], 4: [76, 118], 5: [122, 92], 6: [124, 118] })],
}
const SCENE = { wall: 'M158 20V184', sit: 'M52 138H94M56 138V184M90 138V184M54 138V86' }
const BONES = [[1, 2], [1, 3, 4], [1, 5, 6], [2, 7, 8], [2, 9, 10]]

export default function Figure({ move, still = false }) {
  const path = useRef()
  const head = useRef()
  useEffect(() => {
    const [a, b] = POSES[move]
    const calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame
    const draw = (time) => {
      const t = calm ? 0.8 : (1 - Math.cos(time / 480)) / 2
      const p = a.map(([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t])
      path.current.setAttribute('d', BONES.map((bone) => 'M' + bone.map((i) => p[i].join(' ')).join('L')).join(''))
      head.current.setAttribute('cx', p[0][0])
      head.current.setAttribute('cy', p[0][1])
      if (!calm) frame = requestAnimationFrame(draw)
    }
    draw(0) // schedules the next frame itself
    return () => cancelAnimationFrame(frame)
  }, [move, still])

  return (
    <svg className="figure" viewBox="0 0 200 200" aria-hidden="true">
      <ellipse cx="100" cy="187" rx="62" ry="7" className="figure-floor" />
      {SCENE[move] && <path d={SCENE[move]} className="figure-prop" />}
      <path ref={path} className="figure-body" />
      <circle ref={head} r="15" className="figure-head" />
    </svg>
  )
}
