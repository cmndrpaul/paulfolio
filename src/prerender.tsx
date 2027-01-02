import { prerenderToNodeStream } from 'react-dom/static'
import App from './App'

/** The HTML of one page, made during the build (vite.config.ts) for search engines and for when the script does not load. */
export async function renderPage(path: string) {
  const { prelude } = await prerenderToNodeStream(<App path={path} />, { progressiveChunkSize: Infinity })
  let html = ''
  for await (const chunk of prelude) html += chunk
  return html.replace(/<link rel="preload"[^>]*>/g, '') // the page's own images are enough
}
