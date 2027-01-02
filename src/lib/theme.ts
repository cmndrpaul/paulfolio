/**
 * Two themes on one set of tokens. `data-theme` on <html> is the single
 * switch: tokens.css redefines the brand vars under [data-theme='dark'], so
 * every existing rule keeps reading --cream / --navy / --white and inverts
 * with it instead of being rewritten.
 *
 * index.html applies the initial preference before first paint.
 */
export type Theme = 'light' | 'dark'

const KEY = 'theme'
let hasManualTheme = false

export function getTheme(): Theme {
  return typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

function updateTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  window.dispatchEvent(new CustomEvent<Theme>('themechange', { detail: theme }))
}

export function watchSystemTheme() {
  const preference = window.matchMedia('(prefers-color-scheme: dark)')
  const update = () => {
    if (hasManualTheme) return
    try {
      const saved = localStorage.getItem(KEY)
      if (saved === 'light' || saved === 'dark') return
    } catch {
      /* The system preference is still available when storage is blocked. */
    }
    updateTheme(preference.matches ? 'dark' : 'light')
  }
  update()
  preference.addEventListener('change', update)
}

function applyTheme(theme: Theme) {
  hasManualTheme = true
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    /* private mode: the theme just does not persist */
  }
  updateTheme(theme)
}

/**
 * While the fade runs, leave out sections more than a quarter screen away: they
 * would be recolored every frame unseen, which is what makes slow phones stutter.
 * The fixed height keeps the page from moving.
 */
function skipFarSections(skip: boolean) {
  const far = [...document.querySelectorAll<HTMLElement>('.portfolio-main > *, .portfolio-footer')].map((el) => {
    const { top, bottom, height } = el.getBoundingClientRect()
    const away = top > window.innerHeight * 1.25 || bottom < window.innerHeight * -0.25
    return { el, height: skip && away ? `${height}px` : '' }
  })
  for (const { el, height } of far) {
    el.style.height = height
    el.style.contentVisibility = height && 'hidden'
  }
}

/** Switch themes by fading the live page's colors (theme-fade.css), the same way on every screen size. */
function setTheme(theme: Theme) {
  const root = document.documentElement
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applyTheme(theme)
    return
  }
  root.dataset.themeFade = 'on'
  skipFarSections(true)
  applyTheme(theme)
  Promise.allSettled(root.getAnimations().map((fade) => fade.finished)).then(() => {
    // Still running when the theme was switched back mid-fade: that switch cleans up.
    if (root.getAnimations().length) return
    delete root.dataset.themeFade
    skipFarSections(false)
  })
}

export function toggleTheme(): Theme {
  const next: Theme = getTheme() === 'dark' ? 'light' : 'dark'
  setTheme(next)
  return next
}
