import { expect, test } from 'vitest'
import { makeHandler, type Row } from './handler'

const setup = () => {
  const rows = new Map<string, Row>()
  const h = makeHandler({
    get: async (u) => rows.get(u) ?? null,
    put: async (u, r, isNew) => (isNew && rows.has(u) ? false : (rows.set(u, r), true)),
    remove: async (u) => void rows.delete(u),
  })
  const call = async (body: object) => {
    const r = await h({ body: JSON.stringify(body) })
    return { code: r.statusCode, ...JSON.parse(r.body) }
  }
  return { rows, call, h }
}
const mine = 'a'.repeat(32), other = 'b'.repeat(32)
const state = (...ids: string[]) => ({ me: { id: 'me1', name: 'himi' }, crew: { v: 1, crew: 'c1', events: ids.map((id, i) => ({ id, day: i })) } })

test('a username can be claimed once', async () => {
  const { call, rows } = setup()
  expect((await call({ op: 'claim', username: 'himi', secret: mine, data: state() })).code).toBe(200)
  expect((await call({ op: 'claim', username: 'himi', secret: other, data: state() })).code).toBe(409)
  expect(rows.get('himi')!.hash).not.toContain(mine) // the key itself is never stored
})

test('only the right key can read or erase', async () => {
  const { call, rows } = setup()
  await call({ op: 'claim', username: 'himi', secret: mine, data: state('s1') })
  expect((await call({ op: 'sync', username: 'himi', secret: other })).code).toBe(403)
  expect((await call({ op: 'delete', username: 'himi', secret: other })).code).toBe(403)
  expect((await call({ op: 'sync', username: 'himi', secret: mine })).data.crew.events).toHaveLength(1)
  expect((await call({ op: 'delete', username: 'himi', secret: mine })).code).toBe(200)
  expect(rows.size).toBe(0)
})

test('sync keeps sets from two phones', async () => {
  const { call } = setup()
  await call({ op: 'claim', username: 'himi', secret: mine, data: state('s1') })
  const r = await call({ op: 'sync', username: 'himi', secret: mine, data: state('s2') })
  expect(r.data.crew.events.map((e: any) => e.id).sort()).toEqual(['s1', 's2'])
})

test('rubbish is refused', async () => {
  const { call, h } = setup()
  expect((await h({ body: 'nope' })).statusCode).toBe(400)
  expect((await h({ body: 'x'.repeat(70_000) })).statusCode).toBe(413)
  expect((await call({ op: 'claim', username: 'A B', secret: mine, data: state() })).code).toBe(400)
  expect((await call({ op: 'claim', username: 'himi', secret: mine, data: { me: 1 } })).code).toBe(400)
})
