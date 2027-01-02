import { useEffect, useRef, type CSSProperties } from 'react'
import { Play } from '@/components/slab'
import { wrappedHills } from '@/lib/wrapped-hills'
import { loadWrapped } from '@/lib/load-wrapped'

const hills = { '--wr-hills': wrappedHills(3) } as CSSProperties

/** The way into the 2026 recap, on the home page. */
export default function WrappedCard() {
  const card = useRef<HTMLElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      loadWrapped().catch(() => {}) // the click tries again
    })
    observer.observe(card.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={card} className="wrapped-card" id="wrapped" aria-labelledby="wrapped-title" data-reveal="up" style={hills}>
      <div>
        <h2 id="wrapped-title">2026 Wrapped</h2>
        <p>My year, one retry at a time.</p>
        <a href="/wrapped"><Play size={14} weight="fill" aria-hidden="true" /> Watch recap</a>
      </div>
      <div className="wrapped-card__fan" aria-hidden="true">
        <img src="/projects/tryretry-400.webp" alt="" loading="lazy" />
        <img src="/wrapped-portrait-small.webp" alt="" loading="lazy" />
        <img src="/projects/linis-400.webp" alt="" loading="lazy" />
      </div>
    </section>
  )
}
