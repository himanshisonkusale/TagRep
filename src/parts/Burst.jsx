// The finish: lime sparks fly out once.
import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function Burst() {
  const box = useRef()
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.fromTo('i', { x: 0, y: 0, opacity: 1, scale: 1 }, {
        x: () => gsap.utils.random(-190, 190),
        y: () => gsap.utils.random(-260, 150),
        rotation: () => gsap.utils.random(-220, 220),
        opacity: 0, scale: 0.3, duration: 1.3, ease: 'expo.out', stagger: 0.004,
      })
    }, box)
    return () => ctx.revert()
  }, [])
  return <div className="burst" ref={box} aria-hidden="true">{Array.from({ length: 44 }, (_, i) => <i key={i} />)}</div>
}
