import { useEffect, useLayoutEffect } from 'react'

/** Tracking starts wider than the final text. Where that would wrap or overflow, the heading fades up instead. */
function trackingFits(heading: HTMLElement) {
  const box = heading.parentElement ?? heading
  const { offsetHeight } = heading
  const { scrollWidth } = box
  heading.style.letterSpacing = 'var(--reveal-tracking)'
  const fits = heading.offsetHeight === offsetHeight && box.scrollWidth === scrollWidth
  heading.style.letterSpacing = ''
  return fits
}

/**
 * Plays each [data-reveal] effect once, when the element scrolls into view.
 * The effects live in scroll-reveal.css. Shown elements are marked with an
 * attribute React does not manage, so re-renders cannot remove it.
 * Looks for new elements whenever `page` changes.
 */
export function useScrollReveal(page?: unknown) {
  // Before the first paint, or the hero would flash before it animates.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.add('reveal-on')
    return () => root.classList.remove('reveal-on')
  }, [])

  useEffect(() => {
    const waiting = new Set(document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-revealed])'))

    function show(elements: HTMLElement[]) {
      const cards = new Map<Element | null, number>() // each group of cards counts from 0
      for (const el of elements) {
        if (!waiting.delete(el)) continue
        observer.unobserve(el)
        if (el.dataset.reveal === 'stagger') {
          const i = cards.get(el.parentElement) ?? 0
          cards.set(el.parentElement, i + 1)
          el.style.setProperty('--i', String(i))
        }
        if (el.dataset.reveal === 'tracking' && !trackingFits(el)) el.style.animationName = 'reveal-up'
        el.dataset.revealed = ''
      }
    }

    const observer = new IntersectionObserver((entries) => {
      show(entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target as HTMLElement))
    }, { rootMargin: '0px 0px -8% 0px' })
    waiting.forEach((el) => observer.observe(el))

    // At the very bottom, show anything a jump skipped or that waits near the page edge.
    function onScroll() {
      if (!waiting.size || window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return
      show([...waiting].filter((el) => el.getClientRects().length && el.getBoundingClientRect().top < window.innerHeight))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [page])
}
