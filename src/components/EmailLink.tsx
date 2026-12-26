import type { ComponentProps } from 'react'
import { profile } from '@/data/profile'
import { openGmail } from '@/lib/contact'

/** Writes to me: Gmail in a new tab on computers, the visitor's mail app on phones. */
export default function EmailLink(props: Omit<ComponentProps<'a'>, 'href' | 'onClick'>) {
  return <a {...props} href={`mailto:${profile.email}`} onClick={(event) => { if (openGmail()) event.preventDefault() }} />
}
