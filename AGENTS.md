# AGENTS.md

Guide for AI coding tools working on this project. The repository is public: put nothing private here.

## What this is

The portfolio of John Paul Gonzaga (cmndrpaul), a freelance developer in the Philippines.
Live at https://johnpaulgonzaga.vercel.app. Vercel deploys every push to `main`.

React 19, TypeScript, Vite 6 and plain CSS. No server and no CSS framework.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on http://localhost:5180 |
| `npm run build` | Type check, then build to `dist/`. Run it after every change |
| `npm run preview` | Serve the built site |

`npm run lint` does not work yet: ESLint has no TypeScript parser. There are no automated tests,
so check changes in a browser, on desktop and phone widths, in light and dark.

## Where things are

| What | Where |
| --- | --- |
| Name, email, social links, numbers on the home page | `src/data/profile.ts` |
| Projects (card and project page) | `src/data/portfolio-projects.ts` |
| Services | `src/data/services.ts` |
| Home page sections, header, footer | `src/App.tsx`, `src/components/` |
| Page switching without reload | `src/hooks/usePages.ts`, `src/lib/pages.ts` |
| Scroll and count-up animations | `src/hooks/useScrollReveal.ts`, `src/styles/scroll-reveal.css` |
| 2026 Wrapped (`/wrapped`) | `src/components/Wrapped*.tsx`, `src/data/wrapped.ts` |
| Contact forms (Web3Forms) | `src/components/ContactForms.tsx`, `src/lib/contact.ts` |
| Privacy, cookies and terms text | `src/components/LegalPage.tsx`, `src/data/legal.ts` |
| Static HTML per page, sitemap, 404 | `vite.config.ts`, `src/prerender.tsx` |
| Styles, one file per section | `src/styles/`, imported in `src/main.tsx` |

## How pages are built

The build writes a real HTML file for each page, with its title, description, share image and
full text, so search engines see the content without running the script. Visitors do not see
that copy: it stays hidden while the app starts, and the app then replaces it.

Because of this, every component must also render without a browser. Use `window`, `document`
and `localStorage` only inside effects and event handlers. `useSyncExternalStore` needs its
third argument.

The home page is built once and only hidden on other pages, so going back is instant.

## Design rules

- Keep the existing look. Do not redesign or reword anything that was not asked for.
- Colors come from `src/styles/tokens.css`: navy, cream and a soft yellow (`--orange` is yellow).
  Every change must work in light and dark. A new themed color also goes in `theme-fade.css`.
- Outlines on click or focus are thin and yellow (`--orange-ink`), like the theme toggle,
  with only one visible at a time.
- Motion respects "reduce motion".
- Words on the site are plain and specific, in the first person.

## Do not break

- `npm run build` fails on purpose if a page comes out without content. Fix the cause.
- `JOHNPAULGONZAGA - RESUME.pdf` and the image paths in `index.html` are linked by name.
- `src/data/github-contributions.json` is updated by a daily GitHub Action. Do not edit it by hand.
- `src/data/wrapped.ts` holds the frozen 2026 numbers.
- The Web3Forms key in `src/lib/contact.ts` is public by design. Never add a real secret.
- If what the site collects or loads changes, update the privacy and cookies pages and their date.

## Git

- Commit and push only when the owner asks. A push to `main` goes live.
- Run `git pull --rebase` first: the GitHub Action also commits to `main`.
- GitHub rejects commits that expose the owner's personal email. Commit with their GitHub
  `noreply` address.
