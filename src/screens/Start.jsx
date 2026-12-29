// First visit: pick a unique username, or bring one over from another phone.
import { useState } from 'react'
import { call, newSecret, readCode, USERNAME } from '../lib/cloud.js'
import Words from '../parts/Words.jsx'

export default function Start({ app }) {
  const [restoring, setRestoring] = useState(false)
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const account = restoring ? readCode(value) : { username: value, secret: newSecret() }
    if (!account || !USERNAME.test(account.username)) return setError(restoring ? 'That code does not look right.' : 'Use 3 to 16 small letters, numbers or _.')
    setBusy(true)
    setError('')
    try {
      await app.join(account, restoring)
    } catch (err) {
      setBusy(false)
      setError(err.status === 409 ? 'That name is taken. Try another.' : err.status === 403 ? 'No account matches that code.' : 'Could not reach the server. Try again.')
    }
  }

  return (
    <form className="start" onSubmit={submit}>
      <span className="logo">Tag<b>Rep</b></span>
      <Words text={restoring ? 'Welcome back.' : 'Pick your name.'} />
      <p className="lead">{restoring ? 'Paste the restore code from your other phone.' : 'No email, no password. Your history is saved under this name.'}</p>
      <label className="name">
        {restoring ? 'Restore code' : 'Username'}
        <input value={value} onChange={(e) => setValue(restoring ? e.target.value : e.target.value.toLowerCase())} maxLength={restoring ? 60 : 16} autoCapitalize="none" autoComplete="off" spellCheck="false" autoFocus />
      </label>
      {error && <p className="lead" role="alert">{error}</p>}
      <div className="actions">
        <button className="cta" disabled={busy || !value}>{busy ? 'One moment…' : restoring ? 'Bring my history' : 'Start'}</button>
        <button type="button" className="link" onClick={() => { setRestoring(!restoring); setValue(''); setError('') }}>
          {restoring ? 'I am new here' : 'I have a restore code'}
        </button>
      </div>
    </form>
  )
}
