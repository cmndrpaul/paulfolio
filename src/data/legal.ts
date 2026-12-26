export type LegalPage = { id: 'privacy' | 'cookies' | 'terms'; name: string; description: string }

/** Change this whenever the text in components/LegalPage.tsx changes. */
export const LEGAL_UPDATED = '27 December 2026'

export const legalPages: LegalPage[] = [
  { id: 'privacy', name: 'Privacy notice', description: 'What information John Paul Gonzaga receives through this website, why, and how to have it corrected or deleted.' },
  { id: 'cookies', name: 'Cookie policy', description: 'This website sets no cookies. See the two small notes it keeps in your browser and how to clear them.' },
  { id: 'terms', name: 'Terms of use', description: 'The terms for using the portfolio website of John Paul Gonzaga.' },
]
