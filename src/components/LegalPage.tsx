import type { ReactNode } from 'react'
import EmailLink from '@/components/EmailLink'
import { LEGAL_UPDATED, type LegalPage as Legal } from '@/data/legal'
import { profile } from '@/data/profile'

const email = <EmailLink>{profile.email}</EmailLink>

/** Each section: its address (#id), heading and text. Keep this true to what the site does. */
const CONTENT: Record<Legal['id'], [id: string, title: string, body: ReactNode][]> = {
  privacy: [
    ['who', 'Who runs this site', (
      <p>I am John Paul Gonzaga, a freelance developer in the Philippines, and this is my portfolio. If you have a question about your information, email me at {email}.</p>
    )],
    ['collect', 'What I receive and why', <>
      <h3>When you book a call</h3>
      <p>The form asks for your name, phone number, email address, and a day and time. It also adds your time zone. I use these to call you at the time you chose.</p>
      <h3>When you send an inquiry</h3>
      <p>The form asks for your name, email address, business, what you need, your budget range, and your deadline. I use these to reply and give you a first estimate.</p>
      <h3>How the forms send</h3>
      <p>When you press the button, your message goes to Web3Forms, a form service that emails it to me. This site does not keep a copy.</p>
      <h3>When you visit</h3>
      <p>The company that hosts this site records technical details of each visit, such as your IP address and the page you opened, to keep the site running and secure. I do not use analytics or ads.</p>
    </>],
    ['others', 'Who else handles it', <>
      <p>I do not sell your information or share it for advertising. Three services are involved:</p>
      <ul>
        <li><strong>Vercel</strong> hosts this site and handles each visit to it.</li>
        <li><strong>Web3Forms</strong> receives what you type in the forms and emails it to me. Its <a href="https://web3forms.com/dpa" target="_blank" rel="noopener noreferrer">data agreement</a> says it can keep a copy for up to three years.</li>
        <li><strong>Google</strong> runs my Gmail inbox, where your message arrives.</li>
      </ul>
    </>],
    ['keep', 'How long I keep it', (
      <p>Your message stays in my inbox while we are talking and, if we work together, as part of the project’s records. You can ask me to delete it at any time.</p>
    )],
    ['rights', 'Your rights', (
      <p>The Philippine Data Privacy Act of 2012 (Republic Act No. 10173) lets you ask what information I have about you, and have it corrected or deleted. Email {email} and I will take care of it. You may also file a complaint with the National Privacy Commission.</p>
    )],
    ['changes', 'Changes to this notice', <p>When I change this notice, I also change the date at the top of the page.</p>],
  ],
  cookies: [
    ['cookies', 'Cookies', <p>This site does not set any cookies, so there is nothing to accept or refuse.</p>],
    ['storage', 'What stays in your browser', <>
      <p>The site keeps three small notes in your browser’s own storage. They are never sent to me or anyone else.</p>
      <table>
        <thead><tr><th scope="col">Name</th><th scope="col">What it does</th><th scope="col">Lasts</th></tr></thead>
        <tbody><tr><td><code>theme</code></td><td>Remembers light or dark mode after you switch it.</td><td>Until you clear it</td></tr>
          <tr><td><code>sounds</code></td><td>Remembers whether button and link sound effects are on or off.</td><td>Until you clear it</td></tr>
          <tr><td><code>sent</code></td><td>Counts the messages you send through the forms, to limit spam to five in 24 hours. It holds only a time and a number.</td><td>The count starts over after 24 hours. The note stays until you clear it</td></tr></tbody>
      </table>
    </>],
    ['analytics', 'Analytics and ads', <p>There are none. This site does not track you or show ads.</p>],
    ['other-sites', 'Other websites', <p>My projects, my social profiles, and Gmail are separate websites. Once you open one of them, its own cookies and policies apply.</p>],
    ['choices', 'Your choices', (
      <p>You can clear this site’s data in your browser settings. Everything still works, and the site goes back to your device’s light or dark setting. For how I handle messages, see the <a href="/privacy">privacy notice</a>.</p>
    )],
  ],
  terms: [
    ['cover', 'What these terms cover', (
      <p>These terms are for using this website. They are not a contract for project work. If we work together, we agree on the scope, schedule, and price in writing before I start.</p>
    )],
    ['information', 'Information on this site', (
      <p>I do my best to keep this site correct and up to date, but details can change. The budget ranges in the inquiry form only help me understand what you need. They are not prices or offers.</p>
    )],
    ['names', 'Projects and names', <>
      <p>Names, logos, and screenshots of the businesses, schools, and tools shown here belong to their owners. They appear only to show work I have done or tools I use.</p>
      <p>The design and writing of this site are mine. Please ask before you reuse them.</p>
    </>],
    ['use', 'Using the site', (
      <p>Please send only genuine messages through the forms, and do not try to damage the site, overload it, or get around its security.</p>
    )],
    ['links', 'Links to other sites', <p>Some links lead to websites that I do not control. I am not responsible for what they show or how they work.</p>],
    ['law', 'Law and changes', (
      <p>Philippine law applies to these terms. When I change them, I also change the date at the top of the page. Questions? Email {email}.</p>
    )],
  ],
}

export default function LegalPage({ page }: { page: Legal }) {
  const sections = CONTENT[page.id]

  return (
    <main className="portfolio-main" id="main-content" tabIndex={-1}>
      <article className="legal" aria-labelledby="legal-title">
        <div className="legal__intro">
          <p className="legal__label">Legal</p>
          <h1 id="legal-title">{page.name}</h1>
          <p className="legal__date">Last updated {LEGAL_UPDATED}</p>
          <nav aria-label="On this page">
            <ol role="list">
              {sections.map(([id, title], i) => (
                <li key={id}><a href={`#${id}`}><span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>{title}</a></li>
              ))}
            </ol>
          </nav>
        </div>
        <div className="legal__text">
          {sections.map(([id, title, body]) => (
            <section key={id} id={id} aria-labelledby={`${id}-title`}>
              <h2 id={`${id}-title`}>{title}</h2>
              {body}
            </section>
          ))}
        </div>
      </article>
    </main>
  )
}
