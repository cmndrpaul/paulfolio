import { useEffect, useId, useRef, useState } from 'react'
import { Check, CircleNotch, MagnifyingGlass, Pause, PencilRuler, Play, RocketLaunch } from '@/components/slab'
import { useMediaQuery } from '@/hooks/useMediaQuery'

/**
 * "How I work" drawn as an n8n-style canvas: three nodes joined by bezier
 * wires, replaying a test execution on a 4.5s CSS loop (see workflow.css for
 * the timeline). Geometry is fixed in px so the SVG wires land exactly on the
 * ports without measuring the DOM: nodes are 92px tall (ports at y=46) and the
 * horizontal gap is 64px; the stacked layout uses a 64px gap and +-30px offsets.
 */

type Step = {
  label: string
  subtitle: string
  detail: string
  Icon: typeof MagnifyingGlass
}

const STEPS: Step[] = [
  {
    label: 'Understand',
    subtitle: 'Goals & scope',
    detail: 'We clarify your goals, audience, and what the project needs to achieve.',
    Icon: MagnifyingGlass,
  },
  {
    label: 'Create',
    subtitle: 'Design & build',
    detail: 'I design and build a solution around the brief, with your feedback along the way.',
    Icon: PencilRuler,
  },
  {
    label: 'Deliver',
    subtitle: 'Polish & launch',
    detail: 'We polish the final work and prepare it for launch or handoff.',
    Icon: RocketLaunch,
  },
]

/* Horizontal wires live in a 64 x 132 box (node height 92 + 40px stagger);
   vertical wires in a 60 x 64 box (30px offset each way, 64px row gap). */
const WIRES = [
  { h: 'M0 46 C32 46 32 86 64 86', v: 'M0 0 C0 32 60 32 60 64' },
  { h: 'M0 86 C32 86 32 46 64 46', v: 'M60 0 C60 32 0 32 0 64' },
]

function Wire({ index }: { index: number }) {
  const { h, v } = WIRES[index]
  return (
    <>
      {[
        { d: h, axis: 'h', box: '0 0 64 132', w: 64, hgt: 132 },
        { d: v, axis: 'v', box: '0 0 60 64', w: 60, hgt: 64 },
      ].map(({ d, axis, box, w, hgt }) => (
        <svg
          key={axis}
          className={`flow-wire flow-wire--${axis} flow-wire--${index + 1}`}
          viewBox={box}
          width={w}
          height={hgt}
          aria-hidden="true"
          focusable="false"
        >
          <path className="flow-wire__base" d={d} />
          <path className="flow-wire__glow" d={d} pathLength={100} />
          <path className="flow-wire__pulse" d={d} pathLength={100} />
        </svg>
      ))}
    </>
  )
}

export default function WorkflowProcess() {
  const [open, setOpen] = useState<number | null>(null)
  const [hushed, setHushed] = useState(false)
  const [paused, setPaused] = useState(false)
  const still = useMediaQuery('(prefers-reduced-motion: reduce)')
  const listRef = useRef<HTMLOListElement>(null)
  const id = useId()

  // Escape dismisses a clicked or hovered popover; a click outside closes it.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(null)
      setHushed(true)
    }
    const onDown = (e: PointerEvent) => {
      if (open === null) return
      const step = listRef.current?.children[open]
      if (!(e.target instanceof Node) || !step?.contains(e.target)) setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  return (
    <section className="portfolio-process" aria-labelledby="process-title">
      <h3 id="process-title">How I work</h3>
      <div className="flow-canvas" data-paused={paused || undefined} data-still={still || undefined}>
        <div className="flow-canvas__bar">
          <span className="flow-canvas__name" aria-hidden="true">how-i-work</span>
          <div className="flow-canvas__controls">
            <span className="flow-canvas__status" aria-hidden="true">
              <span className="flow-canvas__status-run"><i />Executing</span>
              <span className="flow-canvas__status-ok"><i />Succeeded</span>
            </span>
            {!still && (
              <button
                type="button"
                className="flow-canvas__run"
                aria-label={paused ? 'Resume workflow animation' : 'Pause workflow animation'}
                title={paused ? 'Resume' : 'Pause'}
                onClick={() => setPaused((p) => !p)}
              >
                {paused ? <Play size={14} weight="fill" aria-hidden="true" /> : <Pause size={14} weight="fill" aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>
        <ol
          className="flow"
          role="list"
          ref={listRef}
          data-hushed={hushed || undefined}
          onPointerLeave={() => setHushed(false)}
          onFocus={() => setHushed(false)}
        >
          {STEPS.map(({ label, subtitle, detail, Icon }, i) => {
            const popId = `${id}-step-${i}`
            return (
              <li className={`flow-step flow-step--${i + 1}`} key={label} data-open={open === i || undefined}>
                <button
                  type="button"
                  className="flow-node"
                  aria-expanded={open === i}
                  aria-controls={popId}
                  aria-describedby={popId}
                  onClick={() => setOpen((cur) => (cur === i ? null : i))}
                >
                  <span className="flow-node__icon" aria-hidden="true">
                    <Icon size={24} weight="bold" />
                  </span>
                  <span className="flow-node__text">
                    <span className="flow-node__title">{label}</span>
                    <span className="flow-node__sub">{subtitle}</span>
                  </span>
                  <span className="flow-node__state" aria-hidden="true">
                    <CircleNotch className="flow-node__spin" size={16} weight="bold" />
                    <Check className="flow-node__done" size={13} weight="bold" />
                  </span>
                </button>
                {i > 0 && <span className="flow-port flow-port--in" aria-hidden="true" />}
                {i < STEPS.length - 1 && <span className="flow-port flow-port--out" aria-hidden="true" />}
                {i < STEPS.length - 1 && <Wire index={i} />}
                {i === STEPS.length - 1 && (
                  <span className="flow-success" aria-hidden="true">
                    <Check size={11} weight="bold" />Success
                  </span>
                )}
                <p className="flow-pop" id={popId}>
                  <strong>Step {i + 1}</strong>{' '}
                  {detail}
                </p>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
