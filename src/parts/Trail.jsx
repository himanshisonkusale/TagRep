// The crew's route. Each set paints its own stretch, so everyone's reps are visible and nobody is ranked.
import { LANDMARKS } from '../data/landmarks.js'
import { totalReps } from '../lib/plan.js'

export const COLORS = ['#B7FF00', '#46E5C0', '#FFB24A', '#FF7AA8', '#7FB2FF', '#D9A6FF']
export const colorMap = (events) => {
  const ids = [...new Set(events.map((e) => e.who))]
  return (who) => COLORS[Math.max(0, ids.indexOf(who)) % COLORS.length]
}

export default function Trail({ events }) {
  const total = totalReps(events)
  const next = LANDMARKS.find((l) => l.at > total) ?? { at: total + 250, name: 'Open road' }
  const end = Math.max(next.at, 120)
  const height = 440
  const at = (reps) => {
    const t = reps / end
    return [104 + 88 * Math.sin(t * Math.PI * 3.2), height - 34 - t * (height - 80)]
  }
  const line = (from, to) => {
    const steps = Math.max(2, Math.ceil(((to - from) / end) * 90))
    return 'M' + Array.from({ length: steps + 1 }, (_, i) => at(from + ((to - from) * i) / steps).join(' ')).join('L')
  }
  const stops = LANDMARKS.filter((l) => l.at <= end)
  const color = colorMap(events)
  let done = 0
  const [x, y] = at(total)

  return (
    <svg className="trail" viewBox={`0 0 360 ${height}`} role="img" aria-label={`Crew trail: ${total} reps, next stop ${next.name} at ${next.at}`}>
      {stops.map((l) => <path key={l.at} d={`M${at(l.at).join(' ')}H216`} className="trail-lead" />)}
      <path d={line(0, end)} className="trail-road" />
      {events.map((e, i) => {
        const from = done
        done += e.n
        return <path key={e.id} d={line(from, done)} className="trail-done" stroke={color(e.who)} style={{ '--i': i }} pathLength="1" />
      })}
      {stops.map((l) => {
        const [lx, ly] = at(l.at)
        return (
          <g key={l.at} className={l.at <= total ? 'stop reached' : 'stop'}>
            <circle cx={lx} cy={ly} r="7" />
            <text x="224" y={ly + 5}>{l.name}<tspan dx="7" className="stop-at">{l.at}</tspan></text>
          </g>
        )
      })}
      <g className="runner" style={{ transform: `translate(${x}px, ${y}px)` }}>
        <circle r="17" className="runner-ring" />
        <circle r="9" />
      </g>
    </svg>
  )
}
