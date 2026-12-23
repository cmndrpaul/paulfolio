import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { useMediaQuery } from '@/hooks/useMediaQuery'

/**
 * "How I work": eight steps joined by wires, replaying one run of a project.
 * Desktop is a staggered row; phones get the same diagram turned on its side.
 * Both share this markup and workflow.css owns the geometry of each.
 */

type Step = {
  title: string
  text: string
  icon: ReactNode
  /** Wire to the next step: start and end y on desktop, relative to this node's top. */
  wire?: [number, number]
}

const STEPS: Step[] = [
  {
    title: 'Talk',
    text: 'You tell me what you need',
    wire: [40, 84],
    icon: <path d="M20 4H4a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 4 17h3v4l5-4h8a1.5 1.5 0 0 0 1.5-1.5v-10A1.5 1.5 0 0 0 20 4ZM7.5 8.5h9M7.5 12.5H13" />,
  },
  {
    title: 'Plan',
    text: 'Features, timeline and cost',
    wire: [40, -4],
    icon: (
      <>
        <rect x="4.5" y="4" width="15" height="17" rx="2" />
        <path d="M9 2.5h6v3H9z" fill="currentColor" />
        <path d="M8.5 11l1.2 1.2L12 10M14.5 11.2H16M8.5 16l1.2 1.2L12 15M14.5 16.2H16" />
      </>
    ),
  },
  {
    title: 'Design',
    text: 'A mockup before any code',
    wire: [40, 40],
    icon: <path d="M3.5 20.5l1-4.5L16 4.5a2.1 2.1 0 0 1 3 0l.5.5a2.1 2.1 0 0 1 0 3L8 19.5l-4.5 1ZM14 6.5l3.5 3.5M13 20.5h7.5" />,
  },
  {
    title: 'Review',
    text: 'You approve it or ask for changes',
    wire: [54, 84],
    icon: (
      <>
        <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
  },
  {
    title: 'Build',
    text: 'Coded from the approved design',
    wire: [40, -4],
    icon: <path d="M7.5 7L2.5 12l5 5M16.5 7l5 5-5 5M13.7 4.5l-3.4 15" />,
  },
  {
    title: 'Test',
    text: 'Checked on phone and desktop',
    wire: [40, 84],
    icon: (
      <>
        <path d="M12.5 18.5H4A1.5 1.5 0 0 1 2.5 17V5A1.5 1.5 0 0 1 4 3.5h13A1.5 1.5 0 0 1 18.5 5v2.5M7 21h5.5M6.5 10.8l2.2 2.2 3.8-4" />
        <rect x="15" y="10" width="7" height="11.5" rx="1.5" />
      </>
    ),
  },
  {
    title: 'Launch',
    text: 'Live and ready for your users',
    wire: [40, -4],
    icon: (
      <>
        <path d="M9 15l-3-3c1.5-5 5.5-9.5 15-9.5C21 12 16.5 16 11.5 18L9 15ZM7 10H3.5L6 6.5h4M14 17v3.5L17.5 18v-4M5.5 16C3.7 17 3 21 3 21s4-.7 5-2.5" />
        <circle cx="15" cy="9" r="1.7" />
      </>
    ),
  },
  {
    title: 'Support',
    text: 'Help and updates after launch',
    icon: (
      <>
        <path d="M4 14v-2a8 8 0 0 1 16 0v2M19.5 19.5c0 1.5-1.5 2.2-3 2.2H13" />
        <rect x="2.5" y="13" width="4.5" height="6.5" rx="1.8" />
        <rect x="17" y="13" width="4.5" height="6.5" rx="1.8" />
      </>
    ),
  },
]

const REVIEW = 3

/* Step index at each tick. The run visits Design twice: Review sends it back
   once, then approves. 8 means every step is done. */
const RUN = [0, 1, 2, 3, 2, 3, 4, 5, 6, 7, 8, 8]
const SENT_BACK = 4
const FINISHED = 10
const TICK_MS = 1500

export default function WorkflowProcess() {
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(true)
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  // Reduced motion rests on the finished run; the button can still play it.
  useEffect(() => {
    if (!reducedMotion) return
    setAt(FINISHED)
    setPlaying(false)
  }, [reducedMotion])

  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setAt((tick) => (tick + 1) % RUN.length), TICK_MS)
    return () => clearInterval(timer)
  }, [playing])

  const current = RUN[at]

  return (
    <section className="portfolio-process" aria-labelledby="process-title">
      <header className="hiw-header">
        <h3 id="process-title" data-reveal="tracking">How I work</h3>
        <span className="hiw-status" data-reveal="up">{current < STEPS.length ? `Step ${current + 1} of ${STEPS.length}` : 'Done'}</span>
        <button type="button" className="hiw-toggle" data-reveal="up" aria-label={playing ? 'Pause the workflow' : 'Play the workflow'}
          onClick={() => setPlaying(!playing)}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            {playing
              ? <path d="M4 2h1.6a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1ZM10.4 2H12a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-1.6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z" />
              : <path d="M4 2.2 13.5 8 4 13.8Z" />}
          </svg>
        </button>
      </header>
      <ol className="hiw-steps" data-reveal="up" role="list">
        {STEPS.map(({ title, text, icon, wire }, i) => (
          <li className="hiw-step" key={title} data-state={i < current ? 'done' : i === current ? 'active' : undefined}>
            {i === REVIEW && (
              <span className="hiw-changes" data-active={at === SENT_BACK || undefined} aria-hidden="true">
                <svg width="40" height="82" viewBox="0 0 40 82"><path d="M40 0H16Q0 0 0 16V68Q0 82 12 82H19" /></svg>
                <span>Changes</span>
                <svg width="40" height="82" viewBox="0 0 40 82"><path d="M0 0H24Q40 0 40 16V54Q40 66 28 66H14" /></svg>
              </span>
            )}
            {wire && (
              <span className="hiw-wire" aria-hidden="true">
                <svg viewBox="0 0 100 80" preserveAspectRatio="none">
                  <path d={`M0 ${wire[0]}C60 ${wire[0]} 44 ${wire[1]} 100 ${wire[1]}`} />
                </svg>
                <i style={{ '--wire-end': wire[1] } as CSSProperties} />
              </span>
            )}
            <span className="hiw-node" aria-hidden="true">
              <svg className="hiw-icon" viewBox="0 0 24 24">{icon}</svg>
              <svg className="hiw-badge" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="12" />
                <path className="hiw-badge__check" d="M7 12.5l3.3 3.3L17 9" />
                <path className="hiw-badge__spin" d="M12 5a7 7 0 1 1-7 7" />
              </svg>
            </span>
            <p className="hiw-text"><strong>{title}</strong>{' '}<span>{text}</span></p>
          </li>
        ))}
      </ol>
    </section>
  )
}
