/** The services offered. Read by the Services section and the site footer. */
export type Service = {
  title: string
  description: string
  bullets: string[]
}

export const SERVICES: Service[] = [
  {
    title: 'Websites',
    description: 'Responsive, accessible interfaces that look right and work smoothly on every screen.',
    bullets: ['Responsive layouts', 'Reusable components', 'Accessible interactions'],
  },
  {
    title: 'Web Applications',
    description: 'Complete web applications, from the user interface through the backend and database.',
    bullets: ['Frontend and backend integration', 'Database-driven features', 'Deployment-ready builds'],
  },
  {
    title: 'Graphic Design',
    description: 'Clear, consistent visuals for digital products, brands, and online content.',
    bullets: ['Social media graphics', 'Web and app assets', 'Consistent brand styling'],
  },
  {
    title: 'Video Editing',
    description: 'Engaging video edits shaped for your platform, audience, and message.',
    bullets: ['Clean cuts and pacing', 'Titles and captions', 'Audio and color polish'],
  },
]
