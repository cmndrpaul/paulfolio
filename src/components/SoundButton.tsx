import { useEffect, useState } from 'react'
import { getSoundsEnabled, toggleSounds } from '@/lib/ui-sounds'

export default function SoundButton({ className = '' }: { className?: string }) {
  const [enabled, setEnabled] = useState(true)

  useEffect(() => {
    const sync = () => setEnabled(getSoundsEnabled())
    sync()
    window.addEventListener('soundschange', sync)
    return () => window.removeEventListener('soundschange', sync)
  }, [])

  return (
    <button
      type="button"
      className={`sound-btn ${className}`.trim()}
      onClick={() => setEnabled(toggleSounds())}
      aria-label={enabled ? 'Mute interface sounds' : 'Unmute interface sounds'}
    >
      <svg
        viewBox="0 0 24 24"
        width={20}
        height={20}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M11 5 6 9H3v6h3l5 4V5Z" />
        {enabled ? (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M18.5 5.5a9.2 9.2 0 0 1 0 13" />
          </>
        ) : (
          <>
            <line x1="22" y1="9" x2="16" y2="15" />
            <line x1="16" y1="9" x2="22" y2="15" />
          </>
        )}
      </svg>
    </button>
  )
}
