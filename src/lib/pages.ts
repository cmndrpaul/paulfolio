import { legalPages, type LegalPage } from '@/data/legal'
import { portfolioProjects, type PortfolioProject } from '@/data/portfolio-projects'
import { wrapped } from '@/data/wrapped'

export const notFound = { id: '404', name: 'Page not found' } as const

export type Page = PortfolioProject | LegalPage | typeof wrapped | typeof notFound

export const isProject = (page: Page): page is PortfolioProject => 'technologies' in page

/** The page at this path, or undefined for the home page. */
export function pageAt(pathname: string): Page | undefined {
  const path = pathname.replace(/\/+$/, '').toLowerCase()
  if (!path) return undefined
  if (path === `/${wrapped.id}`) return wrapped
  return portfolioProjects.find(({ id }) => path === `/projects/${id}`) ?? legalPages.find(({ id }) => path === `/${id}`) ?? notFound
}
