// Sonidos cortitos hechos con el navegador (Web Audio): sin archivos ni servicios externos.
let ctx: AudioContext | null = null
let on = true

export function setSoundOn(v: boolean) {
  on = v
}

function ac() {
  if (!ctx) ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'triangle', vol = 0.18, slideTo?: number) {
  const c = ac()
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, c.currentTime + start)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + start + dur)
  g.gain.setValueAtTime(0.0001, c.currentTime + start)
  g.gain.exponentialRampToValueAtTime(vol, c.currentTime + start + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur)
  o.connect(g).connect(c.destination)
  o.start(c.currentTime + start)
  o.stop(c.currentTime + start + dur + 0.05)
}

export type Sfx = 'tap' | 'correct' | 'oops' | 'coin' | 'win' | 'chest' | 'boing' | 'pop'

export function play(s: Sfx) {
  if (!on) return
  try {
    switch (s) {
      case 'tap':
        tone(660, 0, 0.08, 'sine', 0.1)
        break
      case 'pop':
        tone(520, 0, 0.09, 'sine', 0.14, 880)
        break
      case 'boing':
        tone(220, 0, 0.35, 'sine', 0.2, 520)
        break
      case 'correct':
        tone(523, 0, 0.12)
        tone(659, 0.1, 0.12)
        tone(784, 0.2, 0.22)
        break
      case 'oops':
        // suave, nada de "error" fuerte
        tone(392, 0, 0.16, 'sine', 0.12)
        tone(330, 0.14, 0.24, 'sine', 0.12)
        break
      case 'coin':
        tone(988, 0, 0.08, 'square', 0.06)
        tone(1319, 0.07, 0.25, 'square', 0.06)
        break
      case 'win':
        ;[523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.2))
        tone(1319, 0.48, 0.4)
        break
      case 'chest':
        ;[392, 494, 587, 784, 988].forEach((f, i) => tone(f, i * 0.07, 0.18, 'triangle', 0.14))
        break
    }
  } catch {
    /* sin audio disponible */
  }
}
