import { useEffect, useRef } from 'react'

const JOBS = [
  {
    title: 'Freelance Web Developer',
    place: 'Self-employed, Philippines',
    current: true,
    text: 'I build websites and business systems for clients. My experience comes from school projects, commissions, and systems for outside businesses.',
    tags: ['Websites', 'Web apps', 'Business systems'],
    logo: '/logos/cmndrpaul-mark.svg',
  },
  {
    title: 'Full Stack Developer',
    place: 'Jumpstart Global, Kawit, Cavite',
    text: 'Built an entire networking platform with multi-level marketing, e‑commerce, and dropshipping in one system. I coded the multi-level marketing logic from scratch, without a ready-made engine.',
    tags: ['Laravel', 'MySQL'],
    logo: '/logos/jumpstart-global.webp',
  },
  {
    title: 'Full Stack Intern',
    place: 'Department of Education, Cavite Division Office',
    text: 'Developed an appointment system for Human Resource Management. It automates data encoding and document downloads, so staff spend less time on manual work.',
    tags: ['Laravel', 'MySQL'],
    logo: '/logos/deped.webp',
  },
]

/** A card becomes active when its dot reaches 40% down the screen. */
const FOCUS = 0.4

export default function ExperienceTimeline() {
  const trackRef = useRef<HTMLDivElement>(null)

  // The moving dot and the line filling behind it.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const items = [...track.querySelectorAll<HTMLElement>('.jp-exp__item')]
    let current = -1
    let frame = 0

    function update(force: boolean) {
      frame = 0
      const dotTop = parseFloat(getComputedStyle(track!).getPropertyValue('--dot-top'))
      const trackTop = track!.getBoundingClientRect().top
      const dots = items.map((item) => item.offsetTop + dotTop)
      let active = 0
      dots.forEach((y, i) => { if (trackTop + y <= window.innerHeight * FOCUS) active = i })
      // At the very end of the page, always finish on the last card.
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) active = items.length - 1
      if (active === current && !force) return
      current = active
      track!.style.setProperty('--dot-y', `${dots[active]}px`)
      track!.style.setProperty('--fill', String((dots[active] - dots[0]) / 100))
      items.forEach((item, i) => {
        item.classList.toggle('is-active', i === active)
        item.classList.toggle('is-passed', i < active)
      })
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(() => update(false))
    }

    update(true)
    window.addEventListener('scroll', schedule, { passive: true })
    const resize = new ResizeObserver(() => update(true))
    resize.observe(track)
    return () => {
      window.removeEventListener('scroll', schedule)
      resize.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section className="jp-exp" id="experience" aria-labelledby="experience-title" tabIndex={-1}>
      <div className="jp-exp__intro portfolio-heading">
        <h2 id="experience-title" data-reveal="tracking">Experiences</h2>
        <p className="jp-exp__lead" data-reveal="up">Where I’ve worked, <span>and what I’ve shipped.</span></p>
      </div>
      <div className="jp-exp__track" ref={trackRef}>
        <ol className="jp-exp__list" role="list">
          {JOBS.map(({ title, place, current, text, tags, logo }) => (
            <li className="jp-exp__item" key={title} data-reveal="stagger">
              <article className="jp-exp__card">
                <div className="jp-exp__top">
                  <img className="jp-exp__logo" src={logo} alt="" width="56" height="56" loading="lazy" />
                  <div>
                    <h3>{title}</h3>
                    <p className="jp-exp__place">{place}</p>
                  </div>
                  {current && <span className="jp-exp__now">Current</span>}
                </div>
                <p className="jp-exp__text">{text}</p>
                <ul className="jp-exp__tags" role="list">
                  {tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
              </article>
            </li>
          ))}
        </ol>
        <span className="jp-exp__fill" aria-hidden="true" />
        <span className="jp-exp__dot" aria-hidden="true" />
      </div>
    </section>
  )
}
