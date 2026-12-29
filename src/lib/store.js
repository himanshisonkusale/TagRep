// Everything is saved in this browser only.
import { emptyCrew } from './link.js'

export const newId = () => Math.random().toString(36).slice(2, 10)

const fresh = () => ({ me: { id: newId(), name: '' }, crew: emptyCrew(newId()), sound: true })

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('tagrep'))
    return saved?.me && Array.isArray(saved.crew?.events) ? saved : fresh()
  } catch {
    return fresh()
  }
}

export function save(state) {
  try {
    localStorage.setItem('tagrep', JSON.stringify(state))
  } catch {
    // private mode or storage full: the app still works for this visit
  }
}
