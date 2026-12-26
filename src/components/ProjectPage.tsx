import { ArrowLeft, ArrowRight, ArrowUpRight } from '@/components/slab'
import { portfolioProjects, type PortfolioProject } from '@/data/portfolio-projects'

export default function ProjectPage({ project }: { project: PortfolioProject }) {
  const widths = project.previewWidths ?? [400, 800, 1200]
  const next = portfolioProjects[(portfolioProjects.indexOf(project) + 1) % portfolioProjects.length]

  return (
    <main className="portfolio-main" id="main-content" tabIndex={-1}>
      <article className="project-page" aria-labelledby="project-title">
        <a className="project-page__back" href="/#projects"><ArrowLeft size={16} aria-hidden="true" />All projects</a>

        <header className="project-page__head" data-reveal="up">
          <div>
            <h1 id="project-title">{project.name}</h1>
            <p className="project-page__lead">{project.details}</p>
          </div>
          {project.websiteUrl ? (
            <a className="project-page__visit" href={project.websiteUrl} target="_blank" rel="noopener noreferrer">
              Visit site<span className="sr-only"> (opens in a new tab)</span><ArrowUpRight size={16} weight="bold" aria-hidden="true" />
            </a>
          ) : (
            <p className="project-page__nolink">No public link</p>
          )}
        </header>

        <dl className="project-page__stack" data-reveal="up">
          <dt>Stack</dt>
          <dd>{project.technologies.join(' · ')}</dd>
        </dl>

        <div className="project-page__shot" data-reveal="up">
          <div>
            <span aria-hidden="true"><i /><i /><i /></span>
            <img
              src={`${project.imageBase}-800.webp`}
              srcSet={widths.map((width) => `${project.imageBase}-${width}.webp ${width}w`).join(', ')}
              sizes="(max-width: 1240px) 90vw, 1000px"
              width="1600"
              height="800"
              alt={`Preview of ${project.name}`}
            />
          </div>
        </div>

        <nav className="project-page__more" aria-label="More">
          <a href={`/projects/${next.id}`}>
            <span>Next project</span>
            <strong>{next.name} <ArrowRight size={20} weight="bold" aria-hidden="true" /></strong>
          </a>
          <a href="/#contact">
            <span>Have something similar?</span>
            <strong>Let’s talk <ArrowRight size={20} weight="bold" aria-hidden="true" /></strong>
          </a>
        </nav>
      </article>
    </main>
  )
}
