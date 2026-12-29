// The crew travels inside the link. No server: compress to text on the way out,
// check every field on the way in (anyone can edit a link).
import { MOVES } from '../data/moves.js'

export const LIMITS = { events: 150, reps: 100, name: 16, code: 20000, json: 60000 }
const KINDS = ['set', 'cover', 'back']

export const emptyCrew = (id) => ({ v: 1, crew: id, events: [] })

const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '')

function cleanEvent([id, who, name, move, n, day, kind]) {
  const ok = text(id, 24) && text(who, 24) && MOVES.some((m) => m.id === move) &&
    Number.isInteger(n) && n > 0 && Number.isInteger(day) && KINDS[kind] !== undefined
  if (!ok) return null
  return { id: text(id, 24), who: text(who, 24), name: text(name, LIMITS.name), move, n: Math.min(n, LIMITS.reps), day, kind: KINDS[kind] }
}

export function merge(a, b) {
  const byId = new Map([...a.events, ...b.events].map((e) => [e.id, e]))
  const events = [...byId.values()].sort((x, y) => x.day - y.day).slice(-LIMITS.events)
  return { v: 1, crew: b.crew || a.crew, events }
}

async function pipe(bytes, stream) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer())
}

export async function encode(crew) {
  const rows = crew.events.map((e) => [e.id, e.who, e.name, e.move, e.n, e.day, KINDS.indexOf(e.kind)])
  const bytes = new TextEncoder().encode(JSON.stringify([1, crew.crew, rows]))
  const packed = await pipe(bytes, new CompressionStream('deflate-raw'))
  return btoa(String.fromCharCode(...packed)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export async function decode(code) {
  try {
    if (!code || code.length > LIMITS.code) return null
    const raw = atob(code.replace(/-/g, '+').replace(/_/g, '/'))
    const bytes = await pipe(Uint8Array.from(raw, (c) => c.charCodeAt(0)), new DecompressionStream('deflate-raw'))
    if (bytes.length > LIMITS.json) return null
    const [v, crew, rows] = JSON.parse(new TextDecoder().decode(bytes))
    if (v !== 1 || !text(crew, 24) || !Array.isArray(rows)) return null
    const events = rows.slice(-LIMITS.events).map((r) => Array.isArray(r) && cleanEvent(r)).filter(Boolean)
    return { v: 1, crew: text(crew, 24), events }
  } catch {
    return null
  }
}
