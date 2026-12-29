// Rolling odometer digits.
export default function Counter({ value, className = '' }) {
  const digits = String(value).split('')
  return (
    <div className={'odo ' + className} role="status" aria-label={String(value)}>
      {digits.map((d, i) => (
        <span className="odo-col" key={digits.length - i} aria-hidden="true">
          <span className="odo-strip" style={{ transform: `translateY(${-d}em)` }}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <span key={n}>{n}</span>)}
          </span>
        </span>
      ))}
    </div>
  )
}
