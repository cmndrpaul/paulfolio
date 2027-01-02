import { lazy, memo, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowRight, ArrowUp, EnvelopeSimple } from '@/components/slab'
import EmailLink from '@/components/EmailLink'
import MagneticLink from '@/components/MagneticLink'
import SoundButton from '@/components/SoundButton'
import ThemeButton from '@/components/ThemeButton'
import Home from '@/components/Home'
import GitHubContributions from '@/components/GitHubContributions'
import ProjectsGrid from '@/components/ProjectsGrid'
import ServicesGrid from '@/components/ServicesGrid'
import ExperienceTimeline from '@/components/ExperienceTimeline'
import ContactGrid from '@/components/ContactGrid'
import ProjectPage from '@/components/ProjectPage'
import LegalPage from '@/components/LegalPage'
import NotFound from '@/components/NotFound'
import WrappedCard from '@/components/WrappedCard'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { usePages } from '@/hooks/usePages'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import { profile } from '@/data/profile'
import { SERVICES } from '@/data/services'
import { legalPages } from '@/data/legal'
import { isProject } from '@/lib/pages'
import { loadWrapped } from '@/lib/load-wrapped'
import { initUiSounds } from '@/lib/ui-sounds'

const Wrapped = lazy(loadWrapped)

const navigation = [
  ['home', 'Home'],
  ['projects', 'Projects'],
  ['services', 'Services'],
  ['experience', 'Experience'],
  ['contact', 'Contact'],
] as const

const sectionIds = navigation.map(([id]) => id)
const footerSocials = ['GitHub profile', 'LinkedIn profile', 'Facebook profile']
  .flatMap((label) => profile.socials.filter((social) => social.label === label))

const PortfolioContent = memo(function PortfolioContent() {
  return (
    <>
      <Home />
      <WrappedCard />
      <GitHubContributions />
      <ProjectsGrid />
      <ServicesGrid />
      <ExperienceTimeline />
      <ContactGrid />
    </>
  )
})

export default function App({ path = window.location.pathname }: { path?: string }) {
  const page = usePages(path)
  const pageSection = page && (isProject(page) ? 'projects' : '') // the menu item to mark
  useScrollReveal(page)
  // Built on the first visit, then only hidden, so coming back to it is instant.
  const [homeBuilt, setHomeBuilt] = useState(!page)
  if (!page && !homeBuilt) setHomeBuilt(true)
  // Other pages have no home sections of their own, so the menu links lead back to them.
  const home = page ? '/' : ''
  const mobileHeader = useMediaQuery('(max-width: 800px)')
  const [menuOpen, setMenuOpen] = useState(false)
  const [compact, setCompact] = useState(false)
  const [activeSection, setActiveSection] = useState(pageSection ?? 'home')
  const [pastHero, setPastHero] = useState(false)
  const sentinel = useRef<HTMLDivElement>(null)
  const header = useRef<HTMLElement>(null)
  const menuToggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const marker = sentinel.current
    if (!marker) return
    const observer = new IntersectionObserver(([entry]) => setCompact(!entry.isIntersecting))
    observer.observe(marker)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  useEffect(() => initUiSounds(), [])

  useEffect(() => {
    document.title = page ? `${page.name} — John Paul Gonzaga` : 'John Paul Gonzaga (cmndrpaul) — Portfolio'
  }, [page])

  useEffect(() => {
    const sections = sectionIds.map((id) => document.getElementById(id)).reverse()
    let frame = 0
    let lastProgress = 0
    function updateActiveSection() {
      frame = 0
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = scrollHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollHeight)) : 0
      const atBottom = scrollHeight > 0 && window.scrollY >= scrollHeight - 2
      const headerBottom = header.current?.getBoundingClientRect().bottom ?? 0
      const threshold = atBottom ? 0 : headerBottom + 64
      const section = atBottom ? undefined : sections.find((node) => node && node.getBoundingClientRect().top <= threshold)
      if (progress !== lastProgress) {
        header.current?.style.setProperty('--scroll-progress', String(progress))
        lastProgress = progress
      }
      setPastHero(page ? window.scrollY > 300 : (document.getElementById('home')?.getBoundingClientRect().bottom ?? 0) <= headerBottom)
      setActiveSection(pageSection ?? (atBottom ? 'contact' : section?.id ?? 'home'))
    }
    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(updateActiveSection)
    }
    scheduleUpdate()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      cancelAnimationFrame(frame)
    }
  }, [page, pageSection])

  return (
    <div className="portfolio-shell">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <div className="portfolio-scroll-marker" ref={sentinel} aria-hidden="true" />
      <header className="portfolio-header" data-compact={compact} data-menu-open={menuOpen} ref={header}
        onBlur={(event) => {
          // Tabbing past the menu would land on the page hidden behind it.
          if (mobileHeader && menuOpen && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !mobileHeader || !menuOpen) return
          setMenuOpen(false)
          menuToggle.current?.focus()
        }}>
        <div className="portfolio-header__bar">
          <a className="portfolio-brand" href={`${home}#home`} aria-label={profile.name + ' home'} onClick={() => setMenuOpen(false)}>
            <img src="/favicon.svg" alt="" width="36" height="36" />
            <span>John Paul Gonzaga</span>
          </a>
          <div className="portfolio-header__menu" id="portfolio-menu" inert={mobileHeader && !menuOpen}>
            <div className="portfolio-header__menu-body">
              <nav className="portfolio-nav" aria-label="Main navigation">
                {navigation.map(([id, label], i) => (
                  <a key={id} href={`${home}#${id}`} aria-current={activeSection === id ? 'location' : undefined}
                    onClick={() => setMenuOpen(false)}><span className="portfolio-nav__number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{label}</a>
                ))}
                <a className="portfolio-nav__contact" href={`${home}#contact`}
                  onClick={() => setMenuOpen(false)}>Let’s Talk <ArrowRight size={15} aria-hidden="true" /></a>
              </nav>
            </div>
          </div>
          <div className="portfolio-header__actions">
            <SoundButton className="portfolio-sound" />
            <ThemeButton className="portfolio-theme" />
            <MagneticLink className="portfolio-contact" href={`${home}#contact`}>
              Let’s Talk <ArrowRight size={15} aria-hidden="true" />
            </MagneticLink>
            <button className="portfolio-menu-toggle" type="button" ref={menuToggle}
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={menuOpen} aria-controls="portfolio-menu"
              onClick={(event) => {
                setMenuOpen(!menuOpen)
                if (!menuOpen && event.detail === 0) {
                  requestAnimationFrame(() => header.current?.querySelector<HTMLAnchorElement>('.portfolio-nav a')?.focus())
                }
              }}>
              <span aria-hidden="true" />
              <span aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      {homeBuilt && (
        <main className="portfolio-main" id={page ? undefined : 'main-content'} hidden={!!page} tabIndex={-1}>
          <PortfolioContent />
        </main>
      )}
      {page && (isProject(page) ? <ProjectPage key={page.id} project={page} />
        : page.id === '404' ? <NotFound />
        : page.id === 'wrapped' ? <Suspense fallback={<div className="wr-loading" />}><Wrapped /></Suspense>
        : <LegalPage key={page.id} page={page} />)}
      <footer className="portfolio-footer">
        <div className="portfolio-footer__inner">
          <div className="portfolio-footer__top">
            <div className="portfolio-footer__about">
              <a className="portfolio-brand" href={`${home}#home`} aria-label={profile.name + ' home'}>
                <img src="/favicon.svg" alt="" width="36" height="36" />
                <span>John Paul Gonzaga</span>
              </a>
              <p>Web development, graphic design and AI automation, based in the Philippines.</p>
              <ul className="portfolio-footer__links" role="list" aria-label="Social and contact links">
                {footerSocials.map(({ label, href, iconPath }) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}>
                      <i className="portfolio-footer__mark" style={{ '--footer-icon': `url("${iconPath}")` } as CSSProperties} />
                    </a>
                  </li>
                ))}
                <li><EmailLink aria-label="Email"><EnvelopeSimple size={16} aria-hidden="true" /></EmailLink></li>
              </ul>
            </div>
            <nav className="portfolio-footer__column" aria-labelledby="footer-site">
              <h2 id="footer-site">Site</h2>
              <ul role="list">
                {navigation.map(([id, label]) => (
                  <li key={id}><a href={`${home}#${id}`}>{label}</a></li>
                ))}
              </ul>
            </nav>
            <nav className="portfolio-footer__column" aria-labelledby="footer-services">
              <h2 id="footer-services">Services</h2>
              <ul role="list">
                {SERVICES.map(({ title }) => (
                  <li key={title}><a href={`${home}#services`}>{title}</a></li>
                ))}
              </ul>
            </nav>
            <div className="portfolio-footer__column">
              <h2>Contact</h2>
              <ul role="list">
                <li><EmailLink>{profile.email}</EmailLink></li>
                <li>{profile.location}</li>
                <li><a className="portfolio-footer__talk" href={`${home}#contact`}>Let’s Talk <ArrowRight size={15} aria-hidden="true" /></a></li>
              </ul>
            </div>
          </div>
          <div className="portfolio-footer__bottom">
            <p>© {new Date().getFullYear()} John Paul Gonzaga</p>
            <nav aria-label="Legal">
              <ul role="list">
                {legalPages.map(({ id }) => (
                  <li key={id}><a href={`/${id}`} aria-current={page?.id === id ? 'page' : undefined}>{id[0].toUpperCase() + id.slice(1)}</a></li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </footer>
      <a className="portfolio-top" href={page ? '#main-content' : '#home'} aria-label="Back to top" data-show={pastHero || undefined}>
        <ArrowUp size={20} weight="bold" aria-hidden="true" />
      </a>
    </div>
  )
}
