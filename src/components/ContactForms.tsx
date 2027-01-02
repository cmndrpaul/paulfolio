import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { ArrowRight, CaretDown, CaretLeft, CaretRight, CheckCircle } from '@/components/slab'
import EmailLink from '@/components/EmailLink'
import { profile } from '@/data/profile'
import { sendContact, sendLimitReached, type SendResult } from '@/lib/contact'

/* ============================================================
   Shared bits
   ============================================================ */

type Status =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'handoff'; via: 'gmail' | 'mailto' }
  | { kind: 'error'; text: string }
  | { kind: 'sent'; text: string }

const FAILED = `That did not send. Please email me at ${profile.email} instead.`
const HANDOFF = {
  gmail: 'Gmail opened in a new tab with everything filled in. Press Send there to finish.',
  mailto: 'Your email app should open with everything filled in. Press Send there to finish.',
}

/** Fades `view` out, runs `update` to put the next view in its place, then fades that in while the card resizes. */
async function swapView(view: HTMLElement, update: () => void) {
  const panel = view.parentElement
  const from = panel?.offsetHeight
  if (!panel || !from) return update() // on the other tab or another page: nobody is watching
  const still = document.documentElement.dataset.a11yMotion === 'true'
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!still) {
    await view.animate({ opacity: 0, transform: 'translateY(-8px)' }, { duration: 200, easing: 'ease-in', fill: 'forwards' }).finished
  }
  flushSync(update)
  if (!still) {
    const easing = 'cubic-bezier(.22, 1, .36, 1)'
    panel.animate({ height: [`${from}px`, `${panel.offsetHeight}px`], overflow: ['clip', 'clip'] }, { duration: 450, easing })
    panel.firstElementChild?.animate({ opacity: [0, 1], transform: ['translateY(12px)', 'none'] }, { duration: 450, easing })
  }
  // The new view can start above the screen, as on phones after a long form.
  const card = panel.parentElement
  if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'start' })
}

/** Looks again every second, so the button comes back by itself when the 24 hours are over. */
function everySecond(look: () => void) {
  const timer = setInterval(look, 1000)
  return () => clearInterval(timer)
}

function Footer({ status, idleText, label }: { status: Status; idleText: string; label: string }) {
  const limited = useSyncExternalStore(everySecond, sendLimitReached, () => false)
  if (limited && status.kind !== 'sending') {
    return (
      <div className="ct-form__footer">
        <p className="ct-form__status" data-tone="error" role="status">
          Spamming detected, stop this please! 😄 If you’re a real client, email me at <EmailLink>{profile.email}</EmailLink>.
        </p>
      </div>
    )
  }
  const text =
    status.kind === 'sending' ? 'Sending…'
    : status.kind === 'handoff' ? HANDOFF[status.via]
    : status.kind === 'error' ? status.text
    : idleText
  return (
    <div className="ct-form__footer">
      <p className="ct-form__status" data-tone={status.kind === 'error' ? 'error' : undefined} role="status">{text}</p>
      <button type="submit" className="ct-submit" disabled={status.kind === 'sending'}>
        {label}
        {status.kind === 'sending' ? <span className="ct-spinner" aria-hidden="true" /> : <ArrowRight size={18} weight="bold" aria-hidden="true" />}
      </button>
    </div>
  )
}

function Sent({ title, text, again, onAgain }: { title: string; text: string; again: string; onAgain: (view: HTMLElement) => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const view = useRef<HTMLDivElement>(null)
  useEffect(() => heading.current?.focus({ preventScroll: true }), [])
  return (
    <div className="ct-sent" ref={view}>
      <CheckCircle size={30} weight="fill" aria-hidden="true" />
      <h3 ref={heading} tabIndex={-1}>{title}</h3>
      <p>{text}</p>
      <button type="button" className="ct-sent__again" onClick={() => view.current && onAgain(view.current)}>{again}</button>
    </div>
  )
}

/** Hidden from people; bots that fill every field get a fake success. */
function Honeypot() {
  return (
    <div className="ct-hp" aria-hidden="true">
      <label>Leave this empty <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" /></label>
    </div>
  )
}

function Field({ label, num, wide, children }: { label: string; num?: number; wide?: boolean; children: (id: string) => ReactNode }) {
  const id = useId()
  return (
    <div className={wide ? 'ct-field ct-field--wide' : 'ct-field'}>
      <label htmlFor={id}>
        {num !== undefined && <span className="ct-num" aria-hidden="true">{num}</span>}
        {label}
      </label>
      {children(id)}
    </div>
  )
}

function Select({ id, name, options }: { id: string; name: string; options: string[] }) {
  return (
    <span className="ct-select">
      <select id={id} name={name} required defaultValue="">
        <option value="" disabled>Choose one</option>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
      <CaretDown size={16} weight="bold" aria-hidden="true" />
    </span>
  )
}

const value = (data: FormData, key: string) => String(data.get(key) ?? '').trim()

/* ============================================================
   Book a call
   Days and times are Philippine time (Asia/Manila, UTC+8, no DST).
   Bookable: Monday to Saturday, from tomorrow up to BOOK_AHEAD_DAYS out.
   ============================================================ */

const SLOTS = [10, 11, 13, 14, 15, 16, 17] // 24h, Philippine time
const BOOK_AHEAD_DAYS = 60
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

type Day = { y: number; m: number; d: number } // m is 1-12

const pad = (n: number) => String(n).padStart(2, '0')
const iso = ({ y, m, d }: Day) => `${y}-${pad(m)}-${pad(d)}`
const fromDate = (date: Date): Day => ({ y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() })
const addDays = ({ y, m, d }: Day, n: number) => fromDate(new Date(Date.UTC(y, m - 1, d + n)))
const weekday = ({ y, m, d }: Day) => new Date(Date.UTC(y, m - 1, d)).getUTCDay() // 0 = Sunday
const sameMonth = (a: Day, b: { y: number; m: number }) => a.y === b.y && a.m === b.m
const slotLabel = (h: number) => `${h > 12 ? h - 12 : h}:00 ${h < 12 ? 'AM' : 'PM'}`
const shortDate = (day: Day) => `${DAY_NAMES[weekday(day)].slice(0, 3)}, ${day.d} ${MONTHS[day.m - 1].slice(0, 3)}`
const longDate = (day: Day) => `${DAY_NAMES[weekday(day)]}, ${day.d} ${MONTHS[day.m - 1]} ${day.y}`

function manilaToday(): Day {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', year: 'numeric', month: 'numeric', day: 'numeric' })
    .formatToParts(new Date())
  const part = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return { y: part('year'), m: part('month'), d: part('day') }
}

/** The slot in the visitor's own time, or '' when they are on Philippine time already. */
function visitorTime(day: Day, hour: number) {
  const at = new Date(Date.UTC(day.y, day.m - 1, day.d, hour - 8))
  if (at.getTimezoneOffset() === -480) return ''
  return new Intl.DateTimeFormat(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(at)
}

const ARROW_STEP: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

export function BookCallForm() {
  const [today] = useState(manilaToday)
  const first = addDays(today, 1)
  const last = addDays(today, BOOK_AHEAD_DAYS)
  const bookable = (day: Day) => iso(day) > iso(today) && iso(day) <= iso(last) && weekday(day) !== 0

  const [selected, setSelected] = useState<Day>(() => {
    let day = first
    while (!bookable(day)) day = addDays(day, 1)
    return day
  })
  const [view, setView] = useState({ y: selected.y, m: selected.m })
  const [hour, setHour] = useState<number | null>(null)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const dayButtons = useRef(new Map<string, HTMLButtonElement>())
  const focusNext = useRef<string | null>(null)
  const timesId = useId()

  useEffect(() => {
    if (!focusNext.current) return
    dayButtons.current.get(focusNext.current)?.focus()
    focusNext.current = null
  })

  const monthIndex = (v: { y: number; m: number }) => v.y * 12 + v.m
  const canPrev = monthIndex(view) > monthIndex(today)
  const canNext = monthIndex(view) < monthIndex(last)
  const shiftMonth = (n: number) => {
    const index = monthIndex(view) - 1 + n
    setView({ y: Math.floor(index / 12), m: (index % 12) + 1 })
  }

  const daysInMonth = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate()
  const lead = (weekday({ ...view, d: 1 }) + 6) % 7 // Monday-first
  const days = Array.from({ length: daysInMonth }, (_, i) => ({ ...view, d: i + 1 }))
  const tabStop = sameMonth(selected, view) ? iso(selected) : days.find(bookable) && iso(days.find(bookable)!)

  const pick = (day: Day, focus = false) => {
    setSelected(day)
    if (focus) focusNext.current = iso(day)
    if (status.kind === 'error') setStatus({ kind: 'idle' })
  }

  const onDayKey = (event: KeyboardEvent<HTMLButtonElement>, day: Day) => {
    const step = ARROW_STEP[event.key]
    if (!step) return
    event.preventDefault()
    for (let next = addDays(day, step); sameMonth(next, view); next = addDays(next, step)) {
      if (bookable(next)) return pick(next, true)
    }
  }

  const local = hour === null ? '' : visitorTime(selected, hour)
  const when = hour === null ? '' : `${shortDate(selected)} at ${slotLabel(hour)}, Philippine time`
  const idleText = hour === null ? 'Now choose a time.' : `${when}${local ? ` (${local} your time)` : ''}.`

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sendLimitReached()) return setStatus({ kind: 'idle' }) // the footer says why
    if (hour === null) {
      setStatus({ kind: 'error', text: 'Choose a time first.' })
      document.getElementById(timesId)?.querySelector('button')?.focus()
      return
    }
    const form = event.currentTarget
    const data = new FormData(form)
    const name = value(data, 'name')
    const email = value(data, 'email')
    const sentText = `I will phone you on ${longDate(selected)} at ${slotLabel(hour)}, Philippine time.`
    const showSent = () => swapView(form, () => setStatus({ kind: 'sent', text: sentText }))
    if (value(data, 'botcheck')) return showSent()
    setStatus({ kind: 'sending' })
    let result: SendResult
    try {
      result = await sendContact({
        subject: `Call request: ${when}`,
        name,
        email,
        fields: [
          ['Request', 'Book a call (15 minutes)'],
          ['When', `${longDate(selected)} at ${slotLabel(hour)}, Philippine time`],
          ['Name', name],
          ['Phone', value(data, 'phone')],
          ['Email', email],
          ['Their time zone', Intl.DateTimeFormat().resolvedOptions().timeZone || 'unknown'],
        ],
      })
    } catch {
      return setStatus({ kind: 'error', text: FAILED })
    }
    if (result === 'sent') return showSent()
    setStatus({ kind: 'handoff', via: result })
  }

  if (status.kind === 'sent') {
    return <Sent title="Call booked." text={status.text} again="Book another time" onAgain={(view) => swapView(view, () => { setHour(null); setStatus({ kind: 'idle' }) })} />
  }

  return (
    <form className="ct-form" onSubmit={submit}>
      <p className="ct-form__intro"><strong>Monday to Saturday,</strong> Philippine time. Pick a day, then a time, and I will phone you.</p>

      <div className="ct-book">
        <div className="ct-cal">
          <div className="ct-cal__head">
            <button type="button" className="ct-cal__nav" onClick={() => shiftMonth(-1)} disabled={!canPrev} aria-label="Previous month">
              <CaretLeft size={14} weight="bold" aria-hidden="true" />
            </button>
            <p className="ct-cal__month" aria-live="polite">{MONTHS[view.m - 1]} {view.y}</p>
            <button type="button" className="ct-cal__nav" onClick={() => shiftMonth(1)} disabled={!canNext} aria-label="Next month">
              <CaretRight size={14} weight="bold" aria-hidden="true" />
            </button>
          </div>
          <div className="ct-cal__week" aria-hidden="true">
            {WEEKDAYS.map((name) => <span key={name}>{name.slice(0, 2)}</span>)}
          </div>
          <div className="ct-cal__days" role="radiogroup" aria-label={`Day, ${MONTHS[view.m - 1]} ${view.y}`}>
            {Array.from({ length: lead }, (_, i) => <span key={`lead-${i}`} />)}
            {days.map((day) => {
              const key = iso(day)
              const open = bookable(day)
              const checked = key === iso(selected)
              return (
                <span key={key}>
                  <button
                    type="button"
                    role="radio"
                    ref={(node) => { if (node) dayButtons.current.set(key, node); else dayButtons.current.delete(key) }}
                    className="ct-day"
                    data-today={key === iso(today) || undefined}
                    aria-checked={checked}
                    aria-label={`${longDate(day)}${key === iso(today) ? ', today' : ''}${open ? '' : ', unavailable'}`}
                    disabled={!open}
                    tabIndex={key === tabStop ? 0 : -1}
                    onClick={() => pick(day)}
                    onKeyDown={(event) => onDayKey(event, day)}
                  >
                    {day.d}
                  </button>
                </span>
              )
            })}
          </div>
        </div>

        <div className="ct-times">
          <p className="ct-times__label">Times</p>
          <p className="ct-times__date">{shortDate(selected)}</p>
          <div className="ct-times__list" id={timesId} role="group" aria-label={`Times on ${longDate(selected)}, Philippine time`}>
            {SLOTS.map((h) => (
              <button
                type="button"
                key={h}
                className="ct-slot"
                aria-pressed={hour === h}
                onClick={() => { setHour(h); if (status.kind === 'error') setStatus({ kind: 'idle' }) }}
              >
                {slotLabel(h)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="ct-fields ct-fields--3">
        <Field label="Your name">{(id) => <input id={id} name="name" required autoComplete="name" />}</Field>
        <Field label="Phone number to call">{(id) => <input id={id} name="phone" type="tel" required autoComplete="tel" />}</Field>
        <Field label="Email">{(id) => <input id={id} name="email" type="email" required autoComplete="email" />}</Field>
      </div>
      <Honeypot />
      <Footer status={status} idleText={idleText} label="Book this call" />
    </form>
  )
}

/* ============================================================
   Send an inquiry
   ============================================================ */

const NEEDS = ['Website', 'Web application', 'Graphic design', 'AI automation', 'Something else']
const BUDGETS = ['Under ₱25,000', '₱25,000 to ₱75,000', '₱75,000 to ₱250,000', 'Over ₱250,000', 'Not sure yet']
const DEADLINES = ['Within 2 weeks', 'Within a month', '1 to 3 months', 'No fixed date']

export function InquiryForm() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [formKey, setFormKey] = useState(0)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sendLimitReached()) return setStatus({ kind: 'idle' }) // the footer says why
    const form = event.currentTarget
    const data = new FormData(form)
    const name = value(data, 'name')
    const email = value(data, 'email')
    const sentText = `I will reply to ${email} within a working day.`
    const showSent = () => swapView(form, () => setStatus({ kind: 'sent', text: sentText }))
    if (value(data, 'botcheck')) return showSent()
    setStatus({ kind: 'sending' })
    let result: SendResult
    try {
      result = await sendContact({
        subject: `Project inquiry from ${name}`,
        name,
        email,
        fields: [
          ['Request', 'Project inquiry'],
          ['Business', value(data, 'business')],
          ['Needs', value(data, 'need')],
          ['Budget', value(data, 'budget')],
          ['Deadline', value(data, 'deadline')],
          ['Name', name],
          ['Email', email],
        ],
      })
    } catch {
      return setStatus({ kind: 'error', text: FAILED })
    }
    if (result === 'sent') return showSent()
    setStatus({ kind: 'handoff', via: result })
  }

  if (status.kind === 'sent') {
    return <Sent title="Inquiry sent." text={status.text} again="Send another inquiry" onAgain={(view) => swapView(view, () => { setFormKey((k) => k + 1); setStatus({ kind: 'idle' }) })} />
  }

  return (
    <form className="ct-form" onSubmit={submit} key={formKey}>
      <p className="ct-form__intro"><strong>Four questions,</strong> enough for me to come back with a first estimate.</p>
      <div className="ct-fields ct-fields--2">
        <Field label="Your business" num={1} wide>
          {(id) => <input id={id} name="business" required placeholder="Name and what it does" />}
        </Field>
        <Field label="What you need" num={2}>{(id) => <Select id={id} name="need" options={NEEDS} />}</Field>
        <Field label="Budget range" num={3}>{(id) => <Select id={id} name="budget" options={BUDGETS} />}</Field>
        <Field label="Deadline" num={4} wide>{(id) => <Select id={id} name="deadline" options={DEADLINES} />}</Field>
        <Field label="Your name">{(id) => <input id={id} name="name" required autoComplete="name" />}</Field>
        <Field label="Email">{(id) => <input id={id} name="email" type="email" required autoComplete="email" />}</Field>
      </div>
      <Honeypot />
      <Footer status={status} idleText="I reply by email within a working day." label="Send inquiry" />
    </form>
  )
}
