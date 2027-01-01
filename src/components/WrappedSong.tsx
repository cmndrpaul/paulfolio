import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from '@/components/slab'

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/** The song box. It plays public/wrappedmusic.m4a; a new `run` starts the song again. */
export default function WrappedSong({ on, run, onStart }: { on: boolean; run: number; onStart: () => void }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(0)

  // A cached file can be ready before React shows the box, and onLoadedMetadata is then lost.
  useEffect(() => setLength(audio.current?.duration || 0), [])

  useEffect(() => {
    const song = audio.current
    if (!on || !song) return
    setFailed(false)
    if (song.error) song.load()
    song.volume = .8 // iPhones ignore this and use the phone's own volume
    song.currentTime = 0
    song.play().catch(() => {}) // a broken file reaches onError; a refused autoplay just leaves the play button
    return () => song.pause()
  }, [on, run])

  function toggle() {
    if (!on || failed) return onStart()
    if (playing) audio.current?.pause()
    else audio.current?.play().catch(() => {})
  }

  const now = on ? time : 0
  return (
    <aside className="wr-song" aria-label="Music">
      <audio
        ref={audio}
        src="/wrappedmusic.m4a"
        preload="metadata"
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => setLength(event.currentTarget.duration)}
        onError={() => { setFailed(true); setPlaying(false) }}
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
