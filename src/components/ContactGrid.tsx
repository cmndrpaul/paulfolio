import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ArrowUp, ArrowUpRight, EnvelopeSimple, FileText, MapPin, Phone } from '@/components/slab'
import { BookCallForm, InquiryForm } from '@/components/ContactForms'
import { profile } from '@/data/profile'

const socials = profile.socials.map(({ label, href, iconPath }) => ({
  label: label.replace(/ profile$/, ''),
  href,
  iconPath,
}))

// Let a long address wrap after the @ rather than mid-word.
const [emailUser, emailDomain] = profile.email.split('@')

const TABS = [
  { key: 'call', title: 'Book a call', sub: '15 minutes, free', Icon: Phone },
  { key: 'inquiry', title: 'Send an inquiry', sub: 'Four questions', Icon: FileText },
] as const

type TabKey = (typeof TABS)[number]['key']

function ContactCard() {
  const [tab, setTab] = useState<TabKey>('call')
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const id = useId()

  // Tabs pattern: arrows / Home / End move between the two tabs.
  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next =
      event.key === 'ArrowRight' ? (index + 1) % TABS.length
      : event.key === 'ArrowLeft' ? (index - 1 + TABS.length) % TABS.length
      : event.key === 'Home' ? 0
      : event.key === 'End' ? TABS.length - 1
      : -1
    if (next < 0) return
    event.preventDefault()
    setTab(TABS[next].key)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className="ct-panel" data-reveal="up">
      <div className="ct-tabs" role="tablist" aria-label="How to get in touch">
        {TABS.map(({ key, title, sub, Icon }, index) => (
          <button
            key={key}
            ref={(node) => { tabRefs.current[index] = node }}
            type="button"
            role="tab"
            id={`${id}-tab-${key}`}
            className="ct-tab"
            aria-selected={tab === key}
            aria-controls={`${id}-panel-${key}`}
            tabIndex={tab === key ? 0 : -1}
            onClick={() => setTab(key)}
            onKeyDown={(event) => onTabKey(event, index)}
          >
            <span className="ct-tab__icon" aria-hidden="true"><Icon size={20} /></span>
            <span className="ct-tab__text">
              <strong>{title}</strong>
              <span>{sub}</span>
            </span>
          </button>
        ))}
      </div>
      {/* Both panels stay mounted so switching tabs keeps what was typed. */}
      {TABS.map(({ key }) => (
        <div key={key} role="tabpanel" id={`${id}-panel-${key}`} aria-labelledby={`${id}-tab-${key}`} hidden={tab !== key}>
          {key === 'call' ? <BookCallForm /> : <InquiryForm />}
        </div>
      ))}
    </div>
  )
}

export default function ContactGrid() {
  return (
    <section className="portfolio-contact-section" id="contact" aria-labelledby="contact-title" tabIndex={-1}>
      <div className="ct">
        <div className="ct-intro">
          <p className="ct-eyebrow" data-reveal="up">
            <span>Contact</span>
            <span aria-hidden="true">/</span>
            <strong>Available for new projects</strong>
          </p>
          <h2 id="contact-title" data-reveal="tracking">Let’s talk about <span>your project.</span></h2>
          <p className="ct-lede" data-reveal="up">
            Book a call and I will phone you at that time, or answer four questions and I will reply within a working day.
          </p>

          <a className="ct-link ct-link--email" data-reveal="up" href={`mailto:${profile.email}`}>
            <span className="ct-dot" aria-hidden="true"><EnvelopeSimple size={19} /></span>
            <span className="ct-link__text">
              <span className="ct-link__label">Email</span>
              <span className="ct-link__address">{emailUser}@<wbr />{emailDomain}</span>
            </span>
            <ArrowUpRight className="ct-link__arrow" size={16} aria-hidden="true" />
          </a>

          <ul className="ct-socials" data-reveal="up" role="list">
            {socials.map(({ label, href, iconPath }) => (
              <li key={href}>
                <a className="ct-link" href={href} target="_blank" rel="noopener noreferrer">
                  <span className="ct-dot" aria-hidden="true">
                    <i style={{ '--ct-icon': `url("${iconPath}")` } as CSSProperties} />
                  </span>
                  <span className="ct-link__name">{label}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="ct-where" data-reveal="up">
            <p><MapPin size={18} aria-hidden="true" />Philippines · Remote-friendly worldwide</p>
            <a className="portfolio-contact-section__top" href="#home" aria-label="Back to top">
              <ArrowUp size={18} aria-hidden="true" />
            </a>
          </div>
        </div>

        <ContactCard />
      </div>
    </section>
  )
}
