import { profile } from '@/data/profile'

/**
 * Where the contact forms send. This is a static site, so there is no server of
 * our own: the form posts straight to Web3Forms, which emails the address the key
 * was created for. The key is public by design, so it can live in the code.
 * Changing how messages are sent changes the privacy notice too.
 *
 * With VITE_WEB3FORMS_KEY set to nothing the form instead hands the message to the visitor to send themselves,
 * addressed to profile.email with everything filled in:
 * - computers: Gmail's compose page in a new tab (a mailto: link there often
 *   opens nothing useful, because no desktop mail app is set up);
 * - phones and tablets: a mailto: link, which opens the Gmail app or whichever
 *   mail app the visitor uses.
 */
const KEY = (import.meta.env.VITE_WEB3FORMS_KEY ?? '3a11c5cc-2885-42ff-95ae-d426d3f44641').trim()

export type SendResult = 'sent' | 'gmail' | 'mailto'

type Message = {
  subject: string
  name: string
  email: string
  /** Label / value pairs, in the order they should read in the email. */
  fields: [string, string][]
}

const LIMIT = 5
const LIMIT_MS = 24 * 60 * 60 * 1000

/** What this browser sent, both forms together: when the first message went and how many since. Starts over after 24 hours. */
function sentSoFar() {
  try {
    const [first, count] = (localStorage.getItem('sent') ?? '').split(' ').map(Number)
    const age = Date.now() - first
    if (age >= 0 && age < LIMIT_MS && count > 0) return { first, count }
  } catch { /* storage is blocked: no limit */ }
  return { first: Date.now(), count: 0 }
}

/** shortcut: kept in the browser, so clearing its data gets around it; add hCaptcha if real spam comes. */
export const sendLimitReached = () => sentSoFar().count >= LIMIT

/** Opens Gmail's compose page, addressed to me, in a new tab. False on phones and tablets, or when the tab was blocked. */
export function openGmail(subject = '', body = '') {
  if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) return false
  // Not 'noopener' in the features: with it window.open always returns null,
  // which would hide a blocked pop-up. Cut the link back to this page instead.
  const tab = window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}`
    + `&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank')
  if (tab) tab.opener = null
  return !!tab
}

export async function sendContact({ subject, name, email, fields }: Message): Promise<SendResult> {
  if (!KEY) {
    // Runs synchronously inside the submit click, so the new tab is not blocked as a pop-up.
    const body = fields.map(([label, value]) => `${label}: ${value}`).join('\n')
    const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    if (openGmail(subject, body)) return 'gmail'
    window.location.href = mailto
    return 'mailto'
  }

  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    signal: AbortSignal.timeout(20_000), // or the button would spin forever on a dead connection
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: KEY,
      subject,
      from_name: name,
      replyto: email,
      ...Object.fromEntries(fields),
    }),
  })
  const result = (await response.json().catch(() => null)) as { success?: boolean } | null
  if (!response.ok || !result?.success) throw new Error('The message was not accepted.')
  const { first, count } = sentSoFar()
  try { localStorage.setItem('sent', `${first} ${count + 1}`) } catch { /* storage is blocked: no limit */ }
  return 'sent'
}
