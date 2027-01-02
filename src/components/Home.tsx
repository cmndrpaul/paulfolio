import { Fragment, type CSSProperties } from 'react'
import MagneticLink from '@/components/MagneticLink'
import { profile } from '@/data/profile'
import ToolLogos from '@/components/ToolLogos'

/** Wraps each word so the heading can appear word by word. `first` continues the count from the line above. */
function Words({ text, first = 0 }: { text: string; first?: number }) {
  return text.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="reveal-word" style={{ '--i': first + i } as CSSProperties}>{word}</span>
    </Fragment>
  ))
}

/** A number such as 10+ counts up from 0 (scroll-reveal.css). The real text never changes. */
function Stat({ value }: { value: string }) {
  const [, number, suffix] = /^(\d+)(\D*)$/.exec(value) ?? []
  if (!number) return <dd>{value}</dd>
  return <dd className="count-up" data-suffix={suffix} style={{ '--to': number } as CSSProperties}>{value}</dd>
}

export default function Home() {
  const { line1, line2 } = profile.displayName
  return (
    <>
      <section className="jp-hero" id="home" aria-labelledby="home-title" tabIndex={-1}>
        <div className="jp-hero__text">
          <p className="jp-hero__name" data-reveal="up">John Paul Gonzaga</p>
          <p className="jp-hero__role" data-reveal="up">{profile.role}</p>
          <h1 id="home-title" data-reveal="words">
            <Words text={line1} /> <span><Words text={line2} first={line1.split(' ').length} /></span>
          </h1>
          <p className="jp-hero__intro" data-reveal="up">{profile.hero.body}</p>
          <div className="jp-hero__actions" data-reveal="up">
            <MagneticLink className="jp-hero__btn jp-hero__btn--main" href="#projects">
              Explore projects
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor"
                strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 11L11 3M4.5 3H11v6.5" />
              </svg>
            </MagneticLink>
            <a className="jp-hero__btn" href="/JOHNPAULGONZAGA%20-%20RESUME.pdf" target="_blank" rel="noopener noreferrer"
              onClick={(event) => event.currentTarget.focus()}>{/* Safari does not focus tapped links itself. */}
              Open CV
            </a>
          </div>
          <dl className="jp-hero__stats" data-reveal="up">
            {profile.stats.map(({ value, label }) => (
              <div key={label}><dt>{label}</dt><Stat value={value} /></div>
            ))}
          </dl>
        </div>
        <div className="jp-hero__photo" data-reveal="up">
          {/* index.html fetches these early: keep the files and widths the same in both. */}
          <picture>
            <source media="(max-width: 600px)" srcSet="/portrait-800.webp" />
            <img src="/portrait.webp" alt="Portrait of John Paul Gonzaga in a black suit and tie"
              width="1119" height="1399" fetchPriority="high" />
          </picture>
        </div>
      </section>
      <section className="portfolio-tools" aria-label="Tools I work with">
        <div className="portfolio-tools__marquee">
          <ToolLogos />
          {/* The copy follows the first list, so the loop has no gap. */}
          <ToolLogos aria-hidden="true" />
        </div>
      </section>
    </>
  )
}
