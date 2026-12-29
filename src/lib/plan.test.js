import { describe, it, expect } from 'vitest'
import { setSize, shrink, isComeback, totalReps, firsts, today } from './plan.js'

const ev = (who, day, over = {}) => ({ id: who + day, who, name: who, move: 'wall', n: 5, day, kind: 'set', ...over })

describe('plan', () => {
  it('sizes a set from how much you have today', () => {
    expect(setSize('full', 10)).toBe(10)
    expect(setSize('some', 10)).toBe(6)
    expect(setSize('low', 10)).toBe(3)
  })
  it('gives the smallest set on a comeback', () => {
    expect(setSize('full', 10, true)).toBe(3)
  })
  it('shrinks but never below 1', () => {
    expect(shrink(10)).toBe(5)
    expect(shrink(1)).toBe(1)
  })
  it('calls it a comeback after 2 or more missed days, not for newcomers', () => {
    expect(isComeback([], 'me', 100)).toBe(false)
    expect(isComeback([ev('me', 99)], 'me', 100)).toBe(false)
    expect(isComeback([ev('me', 98)], 'me', 100)).toBe(false)
    expect(isComeback([ev('me', 97)], 'me', 100)).toBe(true)
  })
  it('adds up every rep from everyone', () => {
    expect(totalReps([ev('a', 1), ev('b', 2, { n: 3 })])).toBe(8)
  })
  it('lists firsts for one person', () => {
    expect(firsts([ev('me', 1), ev('you', 1), ev('me', 5, { kind: 'back' })], 'me')).toEqual(['First set', 'Ten reps', 'First crew move', 'First comeback'])
  })
  it('counts days in local time', () => {
    expect(today(new Date(2026, 11, 28, 0, 5)) + 1).toBe(today(new Date(2026, 11, 29, 23, 55)))
  })
})
