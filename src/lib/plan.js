// Set size and comeback are simple rules, not AI. Change the numbers here.
export const ENERGY = { full: 1, some: 0.6, low: 0.3 }
const COMEBACK_AFTER = 3 // days since your last set, so 2 full days missed

export const today = (date = new Date()) =>
  Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000)

export const setSize = (energy, base, comeback = false) =>
  Math.max(1, Math.round(base * ENERGY[comeback ? 'low' : energy]))

export const shrink = (n) => Math.max(1, Math.ceil(n / 2))

export const lastDay = (events, who) =>
  events.reduce((d, e) => (e.who === who && (d === null || e.day > d) ? e.day : d), null)

export function isComeback(events, who, day = today()) {
  const last = lastDay(events, who)
  return last !== null && day - last >= COMEBACK_AFTER
}

export const totalReps = (events) => events.reduce((sum, e) => sum + e.n, 0)

export function firsts(events, who) {
  const mine = events.filter((e) => e.who === who)
  return [
    mine.length > 0 && 'First set',
    totalReps(mine) >= 10 && 'Ten reps',
    mine.length > 0 && events.some((e) => e.who !== who) && 'First crew move',
    mine.some((e) => e.kind === 'back') && 'First comeback',
  ].filter(Boolean)
}
