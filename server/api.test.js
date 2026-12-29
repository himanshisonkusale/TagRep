// The real function with a real Request, against a stand-in for Upstash.
import { afterEach, expect, test, vi } from 'vitest'
import { POST } from '../api/user.js'

afterEach(() => vi.unstubAllGlobals())

const post = (body) => POST(new Request('http://x/api/user', { method: 'POST', body: JSON.stringify(body) }))
const claim = { op: 'claim', username: 'himi', secret: 'a'.repeat(32), data: { me: { id: 'm', name: 'himi' }, crew: { v: 1, crew: 'c', events: [] } } }

test('claims a name with SET NX, and a second claim is refused', async () => {
  const db = new Map()
  vi.stubGlobal('fetch', async (_url, { body }) => {
    const [cmd, key, value, flag] = JSON.parse(body)
    if (cmd !== 'SET') return Response.json({ result: db.get(key) ?? null })
    if (flag === 'NX' && db.has(key)) return Response.json({ result: null })
    db.set(key, value)
    return Response.json({ result: 'OK' })
  })
  expect((await post(claim)).status).toBe(200)
  expect((await post(claim)).status).toBe(409)
  expect((await post({ op: 'sync', username: 'himi', secret: claim.secret })).status).toBe(200)
})

test('a database outage is an error, not "taken"', async () => {
  vi.stubGlobal('fetch', async () => new Response('no', { status: 500 }))
  await expect(post(claim)).rejects.toThrow('database said 500')
})
