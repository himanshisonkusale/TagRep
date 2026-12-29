// Sound, buzz and sharing. Each one is optional: if the browser says no, nothing breaks.
let audio

export function blip(step = 0) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)()
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = 'triangle'
    osc.frequency.value = 262 * 2 ** ([0, 2, 4, 7, 9][step % 5] / 12 + Math.floor(step / 5) % 2)
    gain.gain.setValueAtTime(0.18, audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.25)
    osc.connect(gain).connect(audio.destination)
    osc.start()
    osc.stop(audio.currentTime + 0.26)
  } catch { /* no sound */ }
}

export const buzz = (ms = 18) => navigator.vibrate?.(ms)

export async function share(text, url) {
  try {
    if (navigator.share) {
      await navigator.share({ text, url })
      return 'shared'
    }
    await navigator.clipboard.writeText(`${text} ${url}`)
    return 'copied'
  } catch (e) {
    return e.name === 'AbortError' ? 'cancelled' : 'failed'
  }
}
