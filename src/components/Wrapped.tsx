import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import {
  ArrowCounterClockwise, ArrowLeft, ArrowRight, ArrowUpRight, Check, LinkSimple, Pause, Play, SpeakerHigh, SpeakerSlash, X,
} from '@/components/slab'
import WrappedSong from '@/components/WrappedSong'
import { playPageTurn } from '@/lib/page-turn'
import { portfolioProjects, type PortfolioProject } from '@/data/portfolio-projects'
import { DAYS_2026, PROJECT_IDS, TOTAL_2025 } from '@/data/wrapped'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { wrappedHills } from '@/lib/wrapped-hills'
import '@/styles/wrapped.css'

const number = (value: number) => value.toLocaleString('en-US')
const date = (day: number) => new Date(Date.UTC(2026, 0, 1 + day)).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })

/** The longest run of days that pass the test: its length, first and last day. */
function longestRun(test: (count: number) => boolean) {
  let best = { length: 0, first: 0, last: 0 }
  let length = 0
  DAYS_2026.forEach((count, day) => {
    length = test(count) ? length + 1 : 0
    if (length > best.length) best = { length, first: day - length + 1, last: day }
  })
  return best
}

const total = DAYS_2026.reduce((sum, count) => sum + count, 0)
const activeDays = DAYS_2026.filter(Boolean).length
const quiet = longestRun((count) => count === 0)
const streak = longestRun((count) => count > 0)
const biggest = Math.max(...DAYS_2026)
const months = Array.from({ length: 12 }, (_, month) => ({
  letter: 'JFMAMJJASOND'[month],
  total: DAYS_2026.reduce((sum, count, day) => sum + (new Date(Date.UTC(2026, 0, 1 + day)).getUTCMonth() === month ? count : 0), 0),
}))
const topMonth = Math.max(...months.map((month) => month.total))

const projects = PROJECT_IDS.map((id) => portfolioProjects.find((project) => project.id === id)).filter((project) => project !== undefined)
const toolCounts = new Map<string, number>()
projects.flatMap((project: PortfolioProject) => project.technologies).forEach((tool) => {
  if (tool !== 'Web App') toolCounts.set(tool, (toolCounts.get(tool) ?? 0) + 1)
})
const tools = [...toolCounts].sort((a, b) => b[1] - a[1]).slice(0, 5)

const hills = wrappedHills(5)

const order = (i: number) => ({ '--i': i }) as CSSProperties

/** Counts up to the number. Screen readers get the final number only. */
function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let start = 0
    const step = (now: number) => {
      start ||= now
      const progress = Math.min(1, (now - start) / 1100)
      if (ref.current) ref.current.textContent = number(Math.round(to * (1 - (1 - progress) ** 4)))
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [to])
  return <><span aria-hidden="true" ref={ref}>{number(to)}</span><span className="sr-only">{number(to)}</span></>
}

function Facts({ items }: { items: [value: string, label: string][] }) {
  return <dl className="wr-facts">{items.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
}

const SLIDES: ReactNode[] = [
  <>
    <h2>Three times my <em>2025</em></h2>
    <p className="wr-text">Everything I pushed, opened, and reviewed on GitHub in 2026.</p>
    <div className="wr-fill">
      <p className="wr-big"><Count to={total} /></p>
      <p className="wr-unit">contributions</p>
      <div className="wr-years">
        <p><span>2025</span><span><i style={{ width: `${(TOTAL_2025 / total) * 100}%` }} /></span><b>{number(TOTAL_2025)}</b></p>
        <p><span>2026</span><span><i /></span><b>{number(total)}</b></p>
      </div>
    </div>
    <Facts items={[[String(activeDays), 'active days'], [String(DAYS_2026[364]), 'on the last day of the year']]} />
  </>,
  <>
    <h2>It did not start <em>well</em></h2>
    <p className="wr-text">From {date(quiet.first)} to {date(quiet.last)}, I made nothing. Not one contribution.</p>
    <div className="wr-fill">
      <div className="wr-line"><p className="wr-big"><Count to={quiet.length} /></p><p className="wr-unit">empty days<br />in a row</p></div>
      <div className="wr-dots wr-dots--empty" aria-hidden="true">{Array.from({ length: quiet.length }, (_, i) => <i key={i} style={order(i)} />)}</div>
    </div>
  </>,
  <>
    <h2>So I tried <em>again</em></h2>
    <p className="wr-text">I came back on {date(streak.first)}, and did not miss a day until {date(streak.last + 1)}.</p>
    <div className="wr-fill">
      <div className="wr-line"><p className="wr-big"><Count to={streak.length} /></p><p className="wr-unit">days<br />in a row</p></div>
      <div className="wr-dots" aria-hidden="true">
        {DAYS_2026.slice(streak.first).map((count, i) => <i key={i} data-empty={!count || undefined} data-after={i > streak.length || undefined} style={order(i)} />)}
      </div>
    </div>
    <p className="wr-note">The one empty circle is the day I missed. The yellow ones are me, trying again.</p>
  </>,
  <>
    <h2>October was the <em>loudest</em></h2>
    <p className="wr-text">Every dot is about 25 contributions.</p>
    <div className="wr-fill">
      <ol className="wr-months" role="list">
        {months.map((month, i) => (
          <li key={i} data-top={month.total === topMonth || undefined}>
            <span aria-hidden="true">{month.letter}</span>
            <span className="sr-only">{new Date(Date.UTC(2026, i, 1)).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' })}: {month.total}</span>
            {Array.from({ length: Math.ceil(month.total / 25) }, (_, dot) => <i key={dot} style={order(dot + i * 2)} />)}
          </li>
        ))}
      </ol>
    </div>
    <Facts items={[[String(topMonth), 'in October'], [String(biggest), `on ${date(DAYS_2026.indexOf(biggest))}, my biggest day`]]} />
  </>,
  <>
    <h2>{projects.length} projects, <em>one</em> portfolio</h2>
    <p className="wr-text">Shops, schools, a gym, a resort, a cafe, and a few ideas of my own.</p>
    <ul className="wr-wall" role="list">
      {projects.map((project, i) => <li key={project.id} style={order(i)}><img src={`${project.imageBase}-400.webp`} alt={project.name} /></li>)}
    </ul>
  </>,
  <>
    <h2>The <em>latest</em> three</h2>
    <p className="wr-text">What I was working on as the year ended.</p>
    <ul className="wr-list" role="list">
      {projects.slice(0, 3).map((project, i) => (
        <li key={project.id} style={order(i)}>
          <a href={`/projects/${project.id}`}>
            <img src={`${project.imageBase}-400.webp`} alt="" />
            <span><strong>{project.name}</strong>{project.description}</span>
            <ArrowUpRight size={20} weight="bold" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  </>,
  <>
    <h2>What I kept <em>reaching for</em></h2>
    <p className="wr-text">The tools I used most across those {projects.length} projects.</p>
    <ol className="wr-tools" role="list">
      {tools.map(([tool, count], i) => (
        <li key={tool} style={order(i)}>
          <strong>{tool}</strong>
          <span className="wr-tools__dots" aria-hidden="true">{projects.map((project, dot) => <i key={project.id} data-on={dot < count || undefined} />)}</span>
          <span>{count} projects</span>
        </li>
      ))}
    </ol>
  </>,
  <div className="wr-end">
    <p className="wr-end__lead">And now, it is</p>
    <h2 className="wr-roll" aria-label="2027"><span aria-hidden="true">202<span className="wr-roll__slot"><span>6</span><span>7</span></span></span></h2>
    <p className="wr-end__text">No big plans to announce yet.<br />I will just <em>try again</em>.</p>
    <a className="wr-button" href="/#contact">Build something with me <ArrowRight size={17} weight="bold" aria-hidden="true" /></a>
  </div>,
]

const COUNT = SLIDES.length + 1 // with the cover
const LAST = COUNT - 1

export default function Wrapped() {
  const [at, setAt] = useState(0)
  const [paused, setPaused] = useState(false)
  const [song, setSong] = useState(0) // 0 is off; a new number starts it from the beginning
  const [copied, setCopied] = useState('')
  const main = useRef<HTMLElement>(null)
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)') // no automatic slides
  const wide = useMediaQuery('(min-width: 1260px) and (min-height: 480px)') // room for the song box beside the card
  const songFits = useMediaQuery('(min-height: 560px)') || wide
  const music = song > 0 && songFits

  const go = useCallback((to: number) => setAt(Math.min(LAST, Math.max(0, to))), [])
  const replay = () => { setPaused(false); setAt(1); setSong((n) => (n ? n + 1 : 0)) }

  useEffect(() => main.current?.focus({ preventScroll: true }), [])

  const lastPage = useRef(at)
  useEffect(() => {
    if (lastPage.current === at) return
    lastPage.current = at
    if (music) playPageTurn()
  }, [at, music])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'ArrowRight') go(at + 1)
      else if (event.key === 'ArrowLeft') go(at - 1)
      else if (event.key === 'Escape') main.current?.querySelector<HTMLAnchorElement>('.wr-close')?.click()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [at, go])

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(''), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/wrapped`)
      setCopied('Copied')
    } catch {
      setCopied('Could not copy')
    }
  }

  // Like a story: tap the left side to go back, anywhere else to go on.
  function onTap(event: MouseEvent<HTMLElement>) {
    if (at === 0 || (event.target as Element).closest('a, button')) return
    const { left, width } = event.currentTarget.getBoundingClientRect()
    if (event.clientX - left < width / 3) go(at - 1)
    else go(at + 1)
  }

  const timed = at > 0 && at < LAST && !calm
  const CopyIcon = copied === 'Copied' ? Check : copied ? X : LinkSimple
  const small = songFits && !wide // the song box sits in the card's bottom row
  const songBox = <WrappedSong on={music} run={song} onStart={() => setSong((n) => n + 1)} />
  const next = at === LAST
    ? <button type="button" className="wr-next" aria-label="Watch again" onClick={replay}><ArrowCounterClockwise size={20} weight="bold" /></button>
    : <button type="button" className="wr-next" aria-label="Next slide" onClick={() => go(at + 1)}><ArrowRight size={20} weight="bold" /></button>

  return (
    <main className="wrapped" id="main-content" tabIndex={-1} ref={main}
      aria-label="2026 Wrapped" style={{ '--wr-hills': hills } as CSSProperties}>
      <article className="wr-card">
        <div className="wr-progress" aria-hidden="true">
          {Array.from({ length: COUNT }, (_, i) => (
            <span key={i} data-done={i < at || (i === at && !timed) || undefined}>
              {i === at && timed && <i key={at} style={{ animationPlayState: paused ? 'paused' : 'running' }} onAnimationEnd={() => go(at + 1)} />}
            </span>
          ))}
        </div>
        <header className="wr-top">
          <img src="/favicon.svg" alt="" width="34" height="34" />
          <p>John Paul Gonzaga</p>
          <span className="wr-count"><span className="sr-only">Slide </span>{String(at + 1).padStart(2, '0')} / {String(COUNT).padStart(2, '0')}</span>
          {songFits && (
            <button type="button" aria-label={music ? 'Turn sound off' : 'Turn sound on'} onClick={() => setSong((n) => (n ? 0 : 1))}>
              {music ? <SpeakerHigh size={20} /> : <SpeakerSlash size={20} />}
            </button>
          )}
          {timed && (
            <button type="button" aria-label={paused ? 'Play slides' : 'Pause slides'} onClick={() => setPaused(!paused)}>
              {paused ? <Play size={20} weight="fill" /> : <Pause size={20} weight="fill" />}
            </button>
          )}
          <a className="wr-close" href="/#wrapped" aria-label="Close"><X size={20} weight="bold" /></a>
        </header>

        <section className="wr-slide" key={at} onClick={onTap} aria-live={timed && !paused ? 'off' : 'polite'}>
          {at > 0 ? SLIDES[at - 1] : (
            <div className="wr-cover">
              <div className="wr-cover__photo">
                <img src="/wrapped-portrait.webp" alt="John Paul Gonzaga in a suit and tie, printed in dots" width="760" height="760" />
              </div>
              <h1>2026 <em>Wrapped</em></h1>
              <p>A developer who tries again, even after several retries.</p>
              <div className="wr-cover__start">
                {songFits && (
                  <button type="button" className="wr-button" onClick={() => { setSong(1); go(1) }}>
                    <Play size={16} weight="fill" aria-hidden="true" /> Play with music
                  </button>
                )}
                <button type="button" className={songFits ? 'wr-button wr-button--quiet' : 'wr-button'} onClick={() => go(1)}>
                  {songFits ? 'No music' : 'Start'}
                </button>
              </div>
            </div>
          )}
        </section>

        <footer className="wr-bottom" data-small={small || undefined}>
          <button type="button" aria-label="Previous slide" disabled={at === 0} onClick={() => go(at - 1)}><ArrowLeft size={20} weight="bold" /></button>
          {small && next}
          <button type="button" className="wr-copy" onClick={copy}>
            <CopyIcon size={18} weight="bold" aria-hidden="true" /> <span role="status">{copied || 'Copy Wrapped link'}</span>
          </button>
          {small ? songBox : next}
        </footer>
      </article>

      {wide && songBox}
    </main>
  )
}
