const STORAGE_KEY = 'sounds'
const CLICK_SELECTOR = 'button:enabled, a[href], summary'
const HOVER_SELECTOR =
  'button:enabled, a[href], summary, .portfolio-service-card, .wrapped-card, .contributions__day, .hiw-node'
const HOVER_COOLDOWN_MS = 65
const TWO_PI = Math.PI * 2

type SoundKind = 'hover' | 'click'

interface TransientSpec {
  offsetSec: number
  speedScale: number
  gain: number
}

const SOUND_SPECS: Record<SoundKind, { durationSec: number; transients: readonly TransientSpec[] }> = {
  hover: {
    durationSec: 0.096,
    transients: [
      { offsetSec: 0, speedScale: 1.1, gain: 0.56 },
      { offsetSec: 0.036, speedScale: 1.54, gain: 0.19 },
    ],
  },
  click: {
    durationSec: 0.118,
    transients: [
      { offsetSec: 0, speedScale: 1.0, gain: 0.9 },
      { offsetSec: 0.058, speedScale: 1.54, gain: 0.43 },
    ],
  },
}

let audioCtx: AudioContext | null = null
let buffers: Partial<Record<SoundKind, AudioBuffer>> = {}
let soundsEnabled = true
let lastHoverAt = 0

function readStoredPreference(): boolean {
  if (typeof window === 'undefined') return true
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

export function getSoundsEnabled(): boolean {
  soundsEnabled = readStoredPreference()
  return soundsEnabled
}

function closeAudioContext() {
  if (!audioCtx) return
  const ctx = audioCtx
  audioCtx = null
  buffers = {}
  if (ctx.state !== 'closed') {
    void ctx.close().catch(() => {})
  }
}

export function setSoundsEnabled(enabled: boolean): boolean {
  soundsEnabled = enabled
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off')
    } catch {
      /* private mode: preference stays for this session only */
    }
    if (!enabled) closeAudioContext()
    window.dispatchEvent(new CustomEvent<boolean>('soundschange', { detail: enabled }))
  }
  return soundsEnabled
}

export function toggleSounds(): boolean {
  return setSoundsEnabled(!getSoundsEnabled())
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (audioCtx && audioCtx.state !== 'closed') return audioCtx
  const AudioCtor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtor) return null
  audioCtx = new AudioCtor()
  buffers = {}
  return audioCtx
}

function synthesizeSound(ctx: AudioContext, kind: SoundKind): AudioBuffer {
  const { durationSec, transients } = SOUND_SPECS[kind]
  const sampleRate = ctx.sampleRate
  const length = Math.ceil(durationSec * sampleRate)
  const buffer = ctx.createBuffer(1, length, sampleRate)
  const data = buffer.getChannelData(0)

  for (const { offsetSec, speedScale, gain } of transients) {
    const startIdx = Math.round(offsetSec * sampleRate)
    let i = 0
    for (let n = startIdx; n < length; n++) {
      const s = ((n - startIdx) / sampleRate) * speedScale
      i += 0.48 * (Math.random() * 2 - 1 - i)
      const attack = (i * 0.25 + Math.sin(TWO_PI * 2780 * s) * 0.08) * Math.exp(-450 * s)
      const body =
        0.1 * Math.exp(-90 * s) * Math.sin(TWO_PI * 238 * s) +
        0.09 * Math.exp(-135 * s) * Math.sin(TWO_PI * 557 * s) +
        0.06 * Math.exp(-240 * s) * Math.sin(TWO_PI * 1130 * s)
      data[n] += (attack + body) * gain
    }
  }

  for (let n = 0; n < length; n++) {
    if (data[n] > 1) data[n] = 1
    else if (data[n] < -1) data[n] = -1
  }

  return buffer
}

function playBuffer(ctx: AudioContext, kind: SoundKind) {
  let buffer = buffers[kind]
  if (!buffer) {
    buffer = synthesizeSound(ctx, kind)
    buffers[kind] = buffer
  }
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.playbackRate.value = 0.96 + Math.random() * 0.08
  source.connect(ctx.destination)
  source.start()
}

function findMatchingTarget(node: EventTarget | null, selector: string): Element | null {
  if (!(node instanceof Element)) return null
  const match = node.closest(selector)
  if (!match || match.getAttribute('aria-disabled') === 'true') return null
  return match
}

export function initUiSounds(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {}

  soundsEnabled = readStoredPreference()

  const unlockAudio = () => {
    if (!soundsEnabled) return
    if (audioCtx && audioCtx.state === 'running') return
    const ctx = getAudioContext()
    if (!ctx) return
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
    }
  }

  const handlePointerOver = (event: PointerEvent) => {
    if (!soundsEnabled) return
    if (event.pointerType === 'touch' || event.buttons !== 0) return
    if (!audioCtx || audioCtx.state !== 'running') return

    const target = findMatchingTarget(event.target, HOVER_SELECTOR)
    if (!target) return
    if (event.relatedTarget instanceof Node && target.contains(event.relatedTarget)) return

    const now = performance.now()
    if (now - lastHoverAt < HOVER_COOLDOWN_MS) return
    lastHoverAt = now

    playBuffer(audioCtx, 'hover')
  }

  const handleClick = (event: MouseEvent) => {
    if (!soundsEnabled) return
    const target = findMatchingTarget(event.target, CLICK_SELECTOR)
    if (!target) return

    const ctx = getAudioContext()
    if (!ctx) return

    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          if (soundsEnabled && audioCtx === ctx && ctx.state === 'running') {
            playBuffer(ctx, 'click')
          }
        })
        .catch(() => {})
      return
    }

    if (ctx.state === 'running') {
      playBuffer(ctx, 'click')
    }
  }

  document.addEventListener('pointerdown', unlockAudio, { passive: true, capture: true })
  document.addEventListener('keydown', unlockAudio, { passive: true, capture: true })
  document.addEventListener('pointerover', handlePointerOver)
  document.addEventListener('click', handleClick)

  return () => {
    document.removeEventListener('pointerdown', unlockAudio, true)
    document.removeEventListener('keydown', unlockAudio, true)
    document.removeEventListener('pointerover', handlePointerOver)
    document.removeEventListener('click', handleClick)
  }
}
