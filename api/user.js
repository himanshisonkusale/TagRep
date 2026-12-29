// The server: one Vercel function. The rules are in server/handler.js; this file saves to Upstash Redis.
import { makeHandler } from '../server/handler.js'

async function redis(...command) {
  // Vercel's Upstash integration sets the KV_ names; a database added by hand uses the UPSTASH_ ones.
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
  const res = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(command) })
  if (!res.ok) throw new Error(`database said ${res.status}`) // an outage must never read as "taken" or "no match"
  return (await res.json()).result
}

const handle = makeHandler({
  async get(u) {
    const row = await redis('GET', `user:${u}`)
    return row ? JSON.parse(row) : null
  },
  // NX: only if the name is free (atomic, so two people cannot both get it). XX: only if it still exists.
  async put(u, row, isNew) {
    return (await redis('SET', `user:${u}`, JSON.stringify(row), isNew ? 'NX' : 'XX')) === 'OK'
  },
  async remove(u) {
    await redis('DEL', `user:${u}`)
  },
})

export async function POST(request) {
  const { statusCode, headers, body } = await handle({ body: await request.text() })
  return new Response(body, { status: statusCode, headers })
}
