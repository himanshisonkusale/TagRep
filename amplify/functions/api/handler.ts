// claim a username, sync its history, or erase it. Each username is locked to one secret key.
import { createHash, timingSafeEqual } from 'node:crypto'
import { DeleteItemCommand, DynamoDBClient, GetItemCommand, PutItemCommand } from '@aws-sdk/client-dynamodb'

export type Row = { hash: string; data: string }
export type Store = {
  get(u: string): Promise<Row | null>
  put(u: string, row: Row, isNew: boolean): Promise<boolean> // false: a new name that is already taken
  remove(u: string): Promise<void>
}

const MAX_BODY = 60_000
const MAX_EVENTS = 150

const reply = (statusCode: number, body: object) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
const sha = (s: string) => createHash('sha256').update(s).digest('hex')

const valid = (d: any) =>
  typeof d?.me?.id === 'string' && typeof d.me.name === 'string' && typeof d.crew?.crew === 'string' &&
  Array.isArray(d.crew.events) && d.crew.events.every((e: any) => typeof e?.id === 'string' && Number.isInteger(e.day))

// two phones on one username: keep the sets from both
function combine(saved: any, sent: any) {
  const events = [...new Map([...saved.crew.events, ...sent.crew.events].map((e: any) => [e.id, e])).values()]
    .sort((a: any, b: any) => a.day - b.day)
    .slice(-MAX_EVENTS)
  return { me: { id: saved.me.id, name: sent.me.name || saved.me.name }, crew: { ...saved.crew, events }, sound: sent.sound !== false }
}

export const makeHandler = (store: Store) => async (event: { body?: string; isBase64Encoded?: boolean }) => {
  let req: any
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body ?? '', 'base64').toString() : event.body ?? ''
    if (raw.length > MAX_BODY) return reply(413, { error: 'too big' })
    req = JSON.parse(raw)
  } catch {
    return reply(400, { error: 'bad request' })
  }
  const { op, username, secret, data } = req ?? {}
  if (!/^[a-z0-9_]{3,16}$/.test(username) || !/^[a-f0-9]{32}$/.test(secret)) return reply(400, { error: 'bad request' })
  const hash = sha(secret)

  if (op === 'claim') {
    if (!valid(data)) return reply(400, { error: 'bad request' })
    const clean = combine(data, data)
    return (await store.put(username, { hash, data: JSON.stringify(clean) }, true)) ? reply(200, { data: clean }) : reply(409, { error: 'taken' })
  }

  const row = await store.get(username)
  // same answer for "no such name" and "wrong key"
  if (!row || !timingSafeEqual(Buffer.from(row.hash), Buffer.from(hash))) return reply(403, { error: 'no match' })

  if (op === 'delete') {
    await store.remove(username)
    return reply(200, {})
  }
  if (op === 'sync') {
    const saved = JSON.parse(row.data)
    if (data === undefined) return reply(200, { data: saved }) // restoring on a new phone
    if (!valid(data)) return reply(400, { error: 'bad request' })
    const merged = combine(saved, data)
    const text = JSON.stringify(merged)
    // shortcut: two syncs in the same instant keep the later one; the next sync from the other phone adds its sets back
    if (text !== row.data) await store.put(username, { hash, data: text }, false)
    return reply(200, { data: merged })
  }
  return reply(400, { error: 'bad request' })
}

const db = new DynamoDBClient({})
const TableName = process.env.TABLE

export const handler = makeHandler({
  async get(u) {
    const { Item } = await db.send(new GetItemCommand({ TableName, Key: { u: { S: u } }, ConsistentRead: true }))
    return Item ? { hash: Item.hash.S!, data: Item.data.S! } : null
  },
  async put(u, row, isNew) {
    try {
      await db.send(new PutItemCommand({
        TableName,
        Item: { u: { S: u }, hash: { S: row.hash }, data: { S: row.data }, updated: { S: new Date().toISOString() } },
        ConditionExpression: isNew ? 'attribute_not_exists(u)' : 'attribute_exists(u)',
      }))
      return true
    } catch (e: any) {
      if (e.name === 'ConditionalCheckFailedException') return false
      throw e
    }
  },
  async remove(u) {
    await db.send(new DeleteItemCommand({ TableName, Key: { u: { S: u } } }))
  },
})
