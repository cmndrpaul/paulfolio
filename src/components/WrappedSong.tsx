import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from '@/components/slab'

const TARGET_VOLUME = 0.8
const FADE_IN_MS = 900
const FADE_OUT_MS = 450

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/** The song box. It plays public/wrappedmusic.m4a; a new `run` starts the song again. */
export default function WrappedSong({ on, run, onStart }: { on: boolean; run: number; onStart: () => void }) {
  const audio = useRef<HTMLAudioElement>(null)
  const fadeFrame = useRef(0)
  const fadingOut = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(0)

  function cancelFade() {
    if (fadeFrame.current) {
      cancelAnimationFrame(fadeFrame.current)
      fadeFrame.current = 0
    }
    fadingOut.current = false
  }

  function fadeTo(song: HTMLAudioElement, target: number, duration: number, onDone?: () => void) {
    cancelFade()
    fadingOut.current = target === 0
    const from = song.volume
    if (Math.abs(target - from) < 0.005 || duration <= 0) {
      song.volume = Math.max(0, Math.min(1, target))
      fadingOut.current = false
      onDone?.()
      return
    }
    let start = 0
    const step = (now: number) => {
      start ||= now
      const progress = Math.min(1, (now - start) / duration)
      const eased = progress * progress * (3 - 2 * progress)
      song.volume = Math.max(0, Math.min(1, from + (target - from) * eased))
      if (progress < 1) {
        fadeFrame.current = requestAnimationFrame(step)
      } else {
        fadeFrame.current = 0
        fadingOut.current = false
        onDone?.()
      }
    }
    fadeFrame.current = requestAnimationFrame(step)
  }

  // A cached file can be ready before React shows the box, and onLoadedMetadata is then lost.
  useEffect(() => setLength(audio.current?.duration || 0), [])

  useEffect(() => () => {
    cancelFade()
    audio.current?.pause()
  }, [])

  useEffect(() => {
    const song = audio.current
    if (!song) return
    if (!on) {
      setPlaying(false)
      if (!song.paused) fadeTo(song, 0, FADE_OUT_MS, () => song.pause())
      else cancelFade()
      return
    }
    cancelFade()
    setFailed(false)
    if (song.error) song.load()
    song.volume = 0 // iPhones ignore this and use the phone's own volume
    song.currentTime = 0
    song.play()
      .then(() => {
        if (audio.current === song && !song.paused) fadeTo(song, TARGET_VOLUME, FADE_IN_MS)
      })
      .catch(() => {}) // a broken file reaches onError; a refused autoplay just leaves the play button
  }, [on, run])

  function toggle() {
    if (!on || failed) return onStart()
    const song = audio.current
    if (!song) return
    if (playing) {
      setPlaying(false)
      fadeTo(song, 0, FADE_OUT_MS, () => song.pause())
    } else {
      setPlaying(true)
      if (song.paused) {
        song.volume = 0
        song.play()
          .then(() => {
            if (audio.current === song && !song.paused) fadeTo(song, TARGET_VOLUME, FADE_IN_MS)
          })
          .catch(() => setPlaying(false))
      } else {
        fadeTo(song, TARGET_VOLUME, FADE_IN_MS)
      }
    }
  }

  const now = on ? time : 0
  return (
    <aside className="wr-song" aria-label="Music">
      <audio
        ref={audio}
        src="/wrappedmusic.m4a"
        preload="metadata"
        loop
        onPlay={() => { if (!fadingOut.current) setPlaying(true) }}
        onPause={() => { cancelFade(); setPlaying(false) }}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setLength(event.currentTarget.duration)}
        onError={() => { cancelFade(); setFailed(true); setPlaying(false) }}
      />
      <img className="wr-song__art" src="/wrappedmusic.webp" alt="" width="58" height="58" />
      <p>
        <strong>Chasing Cars</strong>
        {on && failed ? 'Could not play the song' : <><span className="wr-song__by">Snow Patrol{length > 0 && ' · '}</span>{length > 0 && <span>{clock(now)} / {clock(length)}</span>}</>}
      </p>
      <button type="button" aria-label={playing ? 'Pause the song' : 'Play the song'} onClick={toggle}>
        {playing ? <Pause size={18} weight="fill" /> : <Play size={18} weight="fill" />}
      </button>
      <i className="wr-song__line" style={{ transform: `scaleX(${length ? now / length : 0})` }} />
    </aside>
  )
}
