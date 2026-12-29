// On a phone this is invisible. On a laptop it draws a phone and a QR code to open it for real.
import { useMemo } from 'react'
import qrcode from 'qrcode-generator'

export default function PhoneFrame({ children }) {
  const qr = useMemo(() => {
    const q = qrcode(0, 'M')
    q.addData(location.origin + location.pathname)
    q.make()
    return q.createDataURL(5, 2)
  }, [])
  return (
    <div className="stage">
      <aside className="stage-copy">
        <p className="stage-title">Do a few.<br />Tag a friend.</p>
        <img src={qr} alt="QR code to open TagRep on your phone" width="132" height="132" />
        <p>Scan to try it on your phone.</p>
      </aside>
      <main className="phone">{children}</main>
    </div>
  )
}
