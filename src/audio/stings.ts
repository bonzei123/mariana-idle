/** Dezente Web-Audio-Stings – nur wenn Option an. */

export type StingKind = 'crisis' | 'achievement' | 'victory' | 'rival' | 'month'

let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    if (!ctx) ctx = new AC()
    return ctx
  } catch {
    return null
  }
}

function beep(freq: number, durMs: number, gain = 0.04, type: OscillatorType = 'sine') {
  const ac = getCtx()
  if (!ac) return
  void ac.resume()
  const osc = ac.createOscillator()
  const g = ac.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.value = gain
  osc.connect(g)
  g.connect(ac.destination)
  const t0 = ac.currentTime
  g.gain.setValueAtTime(gain, t0)
  g.gain.exponentialRampToValueAtTime(0.001, t0 + durMs / 1000)
  osc.start(t0)
  osc.stop(t0 + durMs / 1000 + 0.02)
}

export function playSting(kind: StingKind, enabled: boolean) {
  if (!enabled) return
  try {
    if (kind === 'crisis') {
      beep(220, 120, 0.05, 'triangle')
      window.setTimeout(() => beep(165, 160, 0.04, 'triangle'), 90)
    } else if (kind === 'achievement') {
      beep(523, 90, 0.035)
      window.setTimeout(() => beep(659, 110, 0.035), 80)
    } else if (kind === 'victory') {
      beep(392, 100, 0.04)
      window.setTimeout(() => beep(523, 100, 0.04), 100)
      window.setTimeout(() => beep(784, 180, 0.045), 200)
    } else if (kind === 'rival') {
      beep(310, 80, 0.035, 'square')
      window.setTimeout(() => beep(247, 100, 0.03, 'square'), 70)
    } else {
      beep(440, 70, 0.025)
      window.setTimeout(() => beep(330, 90, 0.02), 60)
    }
  } catch {
    /* ignore autoplay / audio errors */
  }
}
