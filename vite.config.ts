import { createServer, defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { portfolioProjects } from './src/data/portfolio-projects'
import { legalPages } from './src/data/legal'
import { wrapped } from './src/data/wrapped'

const SITE = 'https://johnpaulgonzaga.vercel.app'

/** Each project and legal page gets its own HTML, so search engines and link previews see
    its title, address and image rather than the home page's. Also fills the sitemap. */
async function writePages() {
  const dist = (path: string) => fileURLToPath(new URL(`./dist/${path}`, import.meta.url))
  // Without the early fetch of the home photo, which these pages do not show.
  const index = readFileSync(dist('index.html'), 'utf8')
  const home = index.replace(/\s*<link rel="preload" as="image"[^>]*>/g, '')

  const pages = [
    ...portfolioProjects.map(({ id, name, description, imageBase, previewWidths }) => (
      { path: `projects/${id}`, name, description, image: `${SITE}${imageBase}-${Math.max(...(previewWidths ?? [1200]))}.webp` })),
    { path: wrapped.id, name: wrapped.name, description: wrapped.description, image: `${SITE}/wrapped.jpg` },
    ...legalPages.map(({ id, name, description }) => ({ path: id, name, description, image: undefined })),
  ]
  // The real content goes into the HTML too. It stays hidden while the app starts and is then
  // replaced by it, so visitors see no difference; if the script fails to load, it shows.
  const server = await createServer({ configFile: fileURLToPath(new URL('./vite.config.ts', import.meta.url)), server: { middlewareMode: true, ws: false, watch: null }, appType: 'custom', logLevel: 'error' })
  const { renderPage } = await server.ssrLoadModule('/src/prerender.tsx') as typeof import('./src/prerender')
  const withContent = async (html: string, path: string) => {
    const content = await renderPage(path)
    const filled = html
      .replace('<script type="module"', `<script type="module" onerror="document.documentElement.classList.remove('starting')"`)
      .replace('<div id="root"></div>', () => `<div id="root"><div data-static>${content}</div></div>`)
    if (!content.includes('<h1') || !filled.includes('onerror=') || !filled.includes('data-static>')) throw new Error(`Static pages: no content for ${path}`)
    return filled
  }

  for (const { path, name, description, image } of pages) {
    const url = `${SITE}/${path}`
    const title = `${name} — John Paul Gonzaga`
    let html = home
    const set = (tag: string, value: string) => {
      const pattern = new RegExp(`(${tag}")[^"]*(")`)
      if (!pattern.test(html)) throw new Error(`Static pages: ${tag} not found in index.html`)
      html = html.replace(pattern, (_, start, end) => start + value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + end)
    }
    set('rel="canonical" href=', url)
    set('name="description" content=', description)
    for (const prefix of ['property="og:', 'name="twitter:']) {
      set(`${prefix}url" content=`, url)
      set(`${prefix}title" content=`, title)
      set(`${prefix}description" content=`, description)
      if (!image) continue
      set(`${prefix}image" content=`, image)
      set(`${prefix}image:alt" content=`, `Preview of ${name}`)
    }
    // These describe the home page's JPEG, not this image.
    if (image) html = html.replace(/\s*<meta property="og:image:(type|width|height)"[^>]*>/g, '')
    html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${title.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</title>`)
    mkdirSync(dist(path), { recursive: true })
    writeFileSync(dist(`${path}/index.html`), await withContent(html, `/${path}`))
  }
  writeFileSync(dist('index.html'), await withContent(index, '/'))
  await server.close()

  // Vercel serves this, with a real 404 status, for any address that does not exist.
  writeFileSync(dist('404.html'), home
    .replace(/<title>[^<]*/, '<title>Page not found — John Paul Gonzaga')
    .replace(/(name="robots" content=")[^"]*/, '$1noindex')
    .replace(/\s*<link rel="canonical"[^>]*>/, ''))

  const entries = pages.map(({ path }) => `  <url><loc>${SITE}/${path}</loc></url>\n`).join('')
  writeFileSync(dist('sitemap.xml'), readFileSync(dist('sitemap.xml'), 'utf8').replace('</urlset>', `${entries}</urlset>`))
}

export default defineConfig({
  plugins: [
    react(),
    { name: 'static-pages', apply: 'build', closeBundle: writePages },
    {
      name: 'inline-entry-css',
      apply: 'build',
      transformIndexHtml: {
        order: 'post',
        handler(html, { bundle }) {
          return html.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/g, (tag, fileName: string) => {
            const asset = bundle?.[fileName]
            return asset?.type === 'asset' && typeof asset.source === 'string'
              ? `<style>${asset.source.replace(/<\/style/gi, '<\\/style')}</style>`
              : tag
          })
        },
      },
    },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5180,
    strictPort: true,
    // Dev-time security headers. In production these MUST be set at the
    // reverse proxy (Nginx) along with CSP, HSTS, and a stricter
    // Permissions-Policy. Do not duplicate them in Nginx config blindly -
    // some headers (e.g. CSP) need values that differ between dev and prod.
    headers: {
      'X-Frame-Options': 'SAMEORIGIN',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), interest-cohort=()',
      'Cross-Origin-Opener-Policy': 'same-origin',
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    cssCodeSplit: true,
  },
})
