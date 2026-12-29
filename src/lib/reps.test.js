import { describe, it, expect } from 'vitest'
import { angle, createCounter } from './reps.js'

const body = (points) => {
  const l = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 1 }))
  for (const [i, p] of Object.entries(points)) l[i] = { visibility: 1, ...p }
  return l
}
const arms = (wristY) => body({ 11: { x: 0.4, y: 0.4 }, 12: { x: 0.6, y: 0.4 }, 15: { x: 0.35, y: wristY }, 16: { x: 0.65, y: wristY } })
const leg = (hip) => body({ 23: hip, 24: hip, 25: { x: 0.6, y: 0.7 }, 26: { x: 0.6, y: 0.7 }, 27: { x: 0.6, y: 0.9 }, 28: { x: 0.6, y: 0.9 } })
const standing = leg({ x: 0.6, y: 0.5 })
const sitting = leg({ x: 0.4, y: 0.7 })

describe('reps', () => {
  it('measures a joint angle', () => {
    expect(angle({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 })).toBeCloseTo(90)
  })
  it('counts one arm raise per up and down, ignoring jitter', () => {
    const c = createCounter('arms')
    for (const y of [0.7, 0.2, 0.22, 0.2, 0.41, 0.39, 0.7, 0.2, 0.7]) c.push(arms(y))
    expect(c.count).toBe(2)
  })
  it('counts arm raises when you stand far from the camera', () => {
    const far = (pose) => pose.map((p) => ({ ...p, x: 0.5 + (p.x - 0.5) * 0.3, y: 0.5 + (p.y - 0.5) * 0.3 }))
    const c = createCounter('arms')
    for (const y of [0.7, 0.2, 0.7, 0.2]) c.push(far(arms(y)))
    expect(c.count).toBe(2)
  })
  it('counts sit-to-stand', () => {
    const c = createCounter('sit')
    for (const pose of [sitting, standing, standing, sitting, standing]) c.push(pose)
    expect(c.count).toBe(2)
  })
  it('ignores frames where the joints are not visible', () => {
    const c = createCounter('arms')
    c.push(arms(0.7))
    c.push(arms(0.2).map((p) => ({ ...p, visibility: 0.1 })))
    expect(c.count).toBe(0)
    expect(c.seen).toBe(false)
  })
  it('has no counter for moves the camera cannot judge', () => {
    expect(createCounter('wall')).toBeNull()
  })
})
