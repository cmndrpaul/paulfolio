import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { watchSystemTheme } from '@/lib/theme'
import { loadWrapped } from '@/lib/load-wrapped'

import './styles/tokens.css'
import './styles/global.css'
import './styles/theme-glyph.css'
import './styles/contact-grid.css'
import './styles/apple.css'
import './styles/portfolio.css'
import './styles/hero.css'
import './styles/wrapped-card.css'
import './styles/contributions.css'
import './styles/workflow.css'
import './styles/experience.css'
import './styles/project-page.css'
import './styles/legal-page.css'
import './styles/not-found.css'
import './styles/scroll-reveal.css'
import './styles/theme-fade.css'

const StandaloneRoutes = lazy(() => import('./StandaloneRoutes'))
const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase()
const section = /^\/(projects|services|about|experience|contact)$/.exec(pathname)?.[1]

if (section || pathname === '/testimonials') {
  window.history.replaceState(window.history.state, '', section ? `/#${section}` : '/')
}

watchSystemTheme()
if (pathname === '/wrapped') loadWrapped().catch(() => {})

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root not found')

createRoot(container).render(
  <StrictMode>
    {pathname === '/thank-you' ? <Suspense fallback={null}><StandaloneRoutes /></Suspense> : <App />}
  </StrictMode>,
)
