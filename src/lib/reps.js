// Counts reps from body points found by MediaPipe (0..1 screen coordinates, y grows downward).
export function angle(a, b, c) {
  const d = Math.abs(Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x))
  return (Math.min(d, 2 * Math.PI - d) * 180) / Math.PI
}

const LEFT_RIGHT = (i) => [i, i + 1]

// For each move: which points we need, and whether this frame is "up", "down" or in between.
const RULES = {
  arms: {
    points: [...LEFT_RIGHT(11), ...LEFT_RIGHT(15)], // shoulders, wrists
    read: (p) => {
      // measured in shoulder widths, so distance from the camera does not matter
      const width = Math.abs(p[11].x - p[12].x) || 0.01
      const lift = ((p[11].y + p[12].y) / 2 - (p[15].y + p[16].y) / 2) / width
      return lift > 0.3 ? 'up' : lift < -0.8 ? 'down' : null
    },
  },
  sit: {
    points: [...LEFT_RIGHT(23), ...LEFT_RIGHT(25), ...LEFT_RIGHT(27)], // hips, knees, ankles
    read: (p) => {
      const knee = (angle(p[23], p[25], p[27]) + angle(p[24], p[26], p[28])) / 2
      return knee > 155 ? 'up' : knee < 115 ? 'down' : null
    },
  },
}

export function createCounter(moveId) {
  const rule = RULES[moveId]
  if (!rule) return null
  let state = null
  return {
    count: 0,
    seen: false,
    push(points) {
      this.seen = !!points && rule.points.every((i) => points[i]?.visibility > 0.5)
      if (!this.seen) return this.count
      const next = rule.read(points)
      if (next === 'up' && state === 'down') this.count++
      if (next) state = next
      return this.count
    },
  }
}
