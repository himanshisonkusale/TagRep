import { describe, it, expect } from 'vitest'
import { encode, decode, merge, emptyCrew, LIMITS } from './link.js'

const ev = (id, over = {}) => ({ id, who: 'u1', name: 'Riya', move: 'wall', n: 5, day: 20000, kind: 'set', ...over })
const crew = (...events) => ({ ...emptyCrew('c1'), events })

describe('link', () => {
  it('survives a round trip, including Hindi names', async () => {
    const c = crew(ev('a', { name: 'रिया' }))
    expect(await decode(await encode(c))).toEqual(c)
  })
  it('gives a url-safe string', async () => {
    expect(await encode(crew(ev('a')))).toMatch(/^[A-Za-z0-9_-]+$/)
  })
  it('returns null for broken links', async () => {
    for (const bad of ['', 'abc', '!!!', 'eJyrrgUAAXUA-Q']) expect(await decode(bad)).toBeNull()
  })
  it('drops hostile or malformed events and clamps the rest', async () => {
    const c = crew(ev('a', { n: 1e9, name: 'x'.repeat(500) }), ev('b', { move: '<img>' }), ev('c', { n: -3 }), { junk: 1 })
    const out = await decode(await encode(c))
    expect(out.events.map((e) => e.id)).toEqual(['a'])
    expect(out.events[0].n).toBe(LIMITS.reps)
    expect(out.events[0].name.length).toBe(LIMITS.name)
  })
  it('merges two copies without double counting, oldest first', () => {
    const out = merge(crew(ev('a'), ev('b', { day: 20002 })), crew(ev('a'), ev('c', { day: 20001 })))
    expect(out.events.map((e) => e.id)).toEqual(['a', 'c', 'b'])
  })
  it('keeps only the newest events past the cap', () => {
    const many = Array.from({ length: LIMITS.events + 5 }, (_, i) => ev('e' + i, { day: 20000 + i }))
    const out = merge(crew(), crew(...many))
    expect(out.events).toHaveLength(LIMITS.events)
    expect(out.events[0].id).toBe('e5')
  })
})
