/**
 * Web Audio API による効果音エンジン（音源ファイル不要の合成音）。
 *
 * ブラウザの自動再生制限のため、AudioContext は初回のユーザー操作後に
 * 生成・resume される。各 play* はオシレーターとノイズで音を合成する。
 */

let ctx: AudioContext | null = null
let noiseBuffer: AudioBuffer | null = null

function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
    noiseBuffer = makeNoiseBuffer(ctx)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** ユーザー操作時に呼んでAudioContextを起こす。 */
export function unlockAudio(): void {
  getCtx()
}

function makeNoiseBuffer(ac: AudioContext): AudioBuffer {
  const len = ac.sampleRate * 1.0
  const buf = ac.createBuffer(1, len, ac.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  return buf
}

interface NoiseOpts {
  duration: number
  gain: number
  type?: BiquadFilterType
  freq?: number
}

function playNoise(ac: AudioContext, o: NoiseOpts): void {
  if (!noiseBuffer) return
  const src = ac.createBufferSource()
  src.buffer = noiseBuffer
  const filter = ac.createBiquadFilter()
  filter.type = o.type ?? 'lowpass'
  filter.frequency.value = o.freq ?? 1200
  const g = ac.createGain()
  const now = ac.currentTime
  g.gain.setValueAtTime(o.gain, now)
  g.gain.exponentialRampToValueAtTime(0.0001, now + o.duration)
  src.connect(filter).connect(g).connect(ac.destination)
  src.start(now)
  src.stop(now + o.duration + 0.02)
}

interface ToneOpts {
  freq: number
  endFreq?: number
  duration: number
  gain: number
  type?: OscillatorType
}

function playTone(ac: AudioContext, o: ToneOpts): void {
  const osc = ac.createOscillator()
  osc.type = o.type ?? 'sine'
  const g = ac.createGain()
  const now = ac.currentTime
  osc.frequency.setValueAtTime(o.freq, now)
  if (o.endFreq) {
    osc.frequency.exponentialRampToValueAtTime(o.endFreq, now + o.duration)
  }
  g.gain.setValueAtTime(o.gain, now)
  g.gain.exponentialRampToValueAtTime(0.0001, now + o.duration)
  osc.connect(g).connect(ac.destination)
  osc.start(now)
  osc.stop(now + o.duration + 0.02)
}

/** 実弾の発砲：太いノイズバースト＋低音キック。 */
export function playLiveShot(): void {
  const ac = getCtx()
  playNoise(ac, { duration: 0.35, gain: 0.6, type: 'lowpass', freq: 1800 })
  playTone(ac, { freq: 90, endFreq: 35, duration: 0.3, gain: 0.7, type: 'sine' })
}

/** 空砲：乾いた軽いクリック音。 */
export function playBlankShot(): void {
  const ac = getCtx()
  playNoise(ac, { duration: 0.09, gain: 0.35, type: 'highpass', freq: 2500 })
  playTone(ac, { freq: 320, endFreq: 140, duration: 0.07, gain: 0.18, type: 'square' })
}

/** 被弾：重い衝撃音（実弾命中時に発砲音へ重ねる）。 */
export function playHit(): void {
  const ac = getCtx()
  playTone(ac, { freq: 60, endFreq: 28, duration: 0.5, gain: 0.55, type: 'sine' })
  playNoise(ac, { duration: 0.2, gain: 0.3, type: 'lowpass', freq: 600 })
}

/** アイテム使用：短いUI音（軽い二音）。 */
export function playItemUse(): void {
  const ac = getCtx()
  playTone(ac, { freq: 520, duration: 0.06, gain: 0.16, type: 'triangle' })
  window.setTimeout(() => {
    playTone(ac, { freq: 780, duration: 0.07, gain: 0.16, type: 'triangle' })
  }, 60)
}

/** ボタン等のクリック音。 */
export function playClick(): void {
  const ac = getCtx()
  playTone(ac, { freq: 220, duration: 0.04, gain: 0.1, type: 'square' })
}
