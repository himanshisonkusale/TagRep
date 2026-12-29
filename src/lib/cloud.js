// Talks to api/user.js on the same site. A plain local run (npm run dev) has no server and stays browser-only.
export const API = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api/user' : '')

export const USERNAME = /^[a-z0-9_]{3,16}$/

export const newSecret = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')

// "username.secret" moves an account to another phone
export function readCode(code) {
  const [username, secret] = code.trim().split('.')
  return USERNAME.test(username) && /^[a-f0-9]{32}$/.test(secret ?? '') ? { username, secret } : null
}

export async function call(op, account, data) {
  const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op, ...account, data }) })
  if (!res.ok) throw Object.assign(new Error(`server said ${res.status}`), { status: res.status })
  return (await res.json()).data
}
