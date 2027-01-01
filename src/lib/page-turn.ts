/** Draws the sound of a paper page turning: a rising brush of noise, then a soft flick as it lands. */
export function drawPageTurn(audio: BaseAudioContext) {
  const noise = audio.createBuffer(1, audio.sampleRate * .4, audio.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  const source = audio.createBufferSource()
  const tone = audio.createBiquadFilter()
  const level = audio.createGain()
  const now = audio.currentTime
  source.buffer = noise
  tone.type = 'bandpass'
  tone.Q.value = .8
  tone.frequency.setValueAtTime(900, now)
  tone.frequency.exponentialRampToValueAtTime(4200, now + .2)
  tone.frequency.exponentialRampToValueAtTime(1800, now + .36)
  level.gain.setValueAtTime(0, now)
  level.gain.linearRampToValueAtTime(.72, now + .13)
  level.gain.linearRampToValueAtTime(.18, now + .2)
  level.gain.linearRampToValueAtTime(1, now + .215)
  level.gain.exponentialRampToValueAtTime(.001, now + .38)
  source.connect(tone).connect(level).connect(audio.destination)
  source.start()
}

let audio: AudioContext | undefined
export function playPageTurn() {
  audio ??= new AudioContext()
  // Phones put the sound to sleep after a call or a locked screen.
  if (audio.state === 'running') drawPageTurn(audio)
  else audio.resume().then(() => drawPageTurn(audio!)).catch(() => {})
}
