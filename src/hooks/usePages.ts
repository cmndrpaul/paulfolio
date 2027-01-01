import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { notFound, pageAt } from '@/lib/pages'

/**
 * Moves between the home page, project pages and legal pages without reloading the site.
 * Returns the page in the address bar, or undefined on the home page. The
 * home page stays in the DOM while hidden, so going back to it is instant.
 */
export function usePages() {
  const [page, setPage] = useState(() => pageAt(window.location.pathname))

  useEffect(() => {
    let shown = pageAt(window.location.pathname)
    let homeScroll: number | undefined
    let openedCard: HTMLElement | undefined
    let timer = 0

    function show(next: typeof shown) {
      if (!shown) {
        homeScroll = window.scrollY
        // Showing the page again would replay every finished reveal.
        document.querySelectorAll<HTMLElement>('[data-revealed]').forEach((el) => { el.dataset.revealed = 'done' })
      }
      shown = next
      document.documentElement.dataset.paged = '' // from now on, pages fade in
      flushSync(() => setPage(next))
    }

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = (event.target as Element).closest('a')
      if (!link || link.target || link.origin !== window.location.origin || link.pathname === window.location.pathname) return
      const next = pageAt(link.pathname)
      if (next === notFound) return // a file, or an address only the server knows

      event.preventDefault()
      clearTimeout(timer)
      const open = () => {
        window.history.pushState(null, '', link.href)
        show(next)
        const section = document.getElementById(link.hash.slice(1))
        if (section) section.scrollIntoView({ behavior: 'instant' })
        else window.scrollTo({ top: 0, behavior: 'instant' })
        document.getElementById('main-content')?.focus({ preventScroll: true })
      }
      openedCard = link.closest('.project-card, .project-page__more, .wrapped-card') ? link : undefined
      if (!openedCard) return open()
      // Long enough to see the ring around the card. Safari does not focus tapped links itself.
      openedCard.focus({ preventScroll: true })
      timer = window.setTimeout(open, 150)
    }

    // The browser's back and forward buttons.
    function onPopState() {
      clearTimeout(timer)
      const next = pageAt(window.location.pathname)
      if (next === shown) return
      show(next)
      if (next || homeScroll === undefined) return
      const top = homeScroll
      // With a #section in the address, the browser jumps there right after this event.
      requestAnimationFrame(() => {
        window.scrollTo({ top, behavior: 'instant' })
        openedCard?.focus({ preventScroll: true })
      })
    }

    document.addEventListener('click', onClick)
    window.addEventListener('popstate', onPopState)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('click', onClick)
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  return page
}
