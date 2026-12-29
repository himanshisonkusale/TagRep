// Draws the "we moved" picture. Names only those who moved today: never who missed.
export async function weCard({ names, total, sample }) {
  await document.fonts.load("900 200px 'Big Shoulders Display'")
  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 1350
  const g = c.getContext('2d')
  g.fillStyle = '#050706'
  g.fillRect(0, 0, 1080, 1350)
  const glow = g.createRadialGradient(540, -60, 0, 540, -60, 900)
  glow.addColorStop(0, '#1d3310')
  glow.addColorStop(1, 'rgba(5,7,6,0)')
  g.fillStyle = glow
  g.fillRect(0, 0, 1080, 1350)

  const poster = (size, color) => { g.font = `900 ${size}px 'Big Shoulders Display'`; g.fillStyle = color }
  const who = names.length > 3 ? `${names.slice(0, 2).join(' + ')} + ${names.length - 2} more` : names.join(' + ')
  poster(120, '#F4F7F2')
  g.fillText(who.toUpperCase(), 80, 210, 920)
  g.fillText('MOVED TODAY.', 80, 325, 920)
  poster(520, '#B7FF00')
  g.fillText(String(total), 70, 830, 940)
  poster(80, '#A4AEA5')
  g.fillText('REPS ON OUR TRAIL', 80, 930)

  g.strokeStyle = '#B7FF00'
  g.lineWidth = 30
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(80, 1100)
  g.bezierCurveTo(360, 960, 560, 1220, 1000, 1040)
  g.stroke()
  poster(64, '#F4F7F2')
  g.fillText('TAGREP · DO A FEW. TAG A FRIEND.', 80, 1260, 920)
  if (sample) { g.font = "600 30px sans-serif"; g.fillStyle = '#A4AEA5'; g.fillText('Includes made-up sample friends', 80, 1310) }

  const blob = await new Promise((done) => c.toBlob(done, 'image/png'))
  return new File([blob], 'tagrep.png', { type: 'image/png' })
}

export async function shareCard(info) {
  const file = await weCard(info)
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return ''
    } catch (e) {
      if (e.name === 'AbortError') return ''
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  return 'Picture saved to your downloads.'
}
