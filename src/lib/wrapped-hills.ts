import { DAYS_2026 } from '@/data/wrapped'

const ROWS = 18

/** Dotted hills drawn from the year itself, as a CSS mask: each column is a few days, as tall as the work done in them. */
export function wrappedHills(daysPerColumn: number) {
  const columns = Array.from({ length: Math.floor(365 / daysPerColumn) }, (_, i) => (
    DAYS_2026.slice(i * daysPerColumn, (i + 1) * daysPerColumn).reduce((sum, count) => sum + count, 0)))
  const smooth = columns.map((value, i) => ((columns[i - 1] ?? value) + value * 2 + (columns[i + 1] ?? value)) / 4)
  const top = Math.max(...smooth)
  const dots = smooth.flatMap((value, x) => Array.from({ length: ROWS }, (_, row) => {
    const radius = Math.min(1, (3 + (value / top) * 15 - row) / 9) * 3.7
    return radius > 0.4 ? `<circle cx="${x * 8 + 4}" cy="${ROWS * 8 - 4 - row * 8}" r="${radius.toFixed(1)}"/>` : ''
  }))
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${columns.length * 8} ${ROWS * 8}">${dots.join('')}</svg>`)}")`
}
