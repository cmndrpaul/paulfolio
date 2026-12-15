import { profile } from '@/data/profile'

/**
 * Where the contact forms send. This is a static site, so there is no server of
 * our own: with VITE_WEB3FORMS_KEY set (free key from https://web3forms.com,
 * delivered to your inbox) the form posts straight to Web3Forms. The key is
 * public by design; Web3Forms only ever emails the address it was created for.
 *
 * Without a key the form hands the message to the visitor to send themselves,
 * addressed to profile.email with everything filled in:
 * - computers: Gmail's compose page in a new tab (a mailto: link there often
 *   opens nothing useful, because no desktop mail app is set up);
 * - phones and tablets: a mailto: link, which opens the Gmail app or whichever
 *   mail app the visitor uses.
 */
const KEY = import.meta.env.VITE_WEB3FORMS_KEY?.trim()

export type SendResult = 'sent' | 'gmail' | 'mailto'

type Message = {
  subject: string
  name: string
  email: string
  /** Label / value pairs, in the order they should read in the email. */
  fields: [string, string][]
}

export async function sendContact({ subject, name, email, fields }: Message): Promise<SendResult> {
  if (!KEY) {
    // Runs synchronously inside the submit click, so the new tab is not blocked as a pop-up.
    const body = fields.map(([label, value]) => `${label}: ${value}`).join('\n')
    const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    const touch = window.matchMedia('(hover: none) and (pointer: coarse)').matches
    if (!touch) {
      const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}`
        + `&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      // Not 'noopener' in the features: with it window.open always returns null,
      // which would hide a blocked pop-up. Cut the link back to this page instead.
      const tab = window.open(gmail, '_blank')
      if (tab) {
        tab.opener = null
        return 'gmail'
      }
    }
    window.location.href = mailto
    return 'mailto'
  }

  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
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
  return 'sent'
}
