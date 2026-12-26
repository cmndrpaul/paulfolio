import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { ArrowUpRight } from '@/components/slab'
import { portfolioProjects, type PortfolioProject } from '@/data/portfolio-projects'

const INITIAL_COUNT = 9

function ProjectCard({ project, ...props }: { project: PortfolioProject } & ComponentProps<'article'>) {
  const previewWidths = project.previewWidths ?? [400, 800, 1200]

  return (
    <article className="project-card" data-reveal="stagger" aria-labelledby={project.id + '-title'} {...props}>
      <div className="project-card__preview" data-fit={project.previewFit}>
        <img
          src={`${project.imageBase}-800.webp`}
          srcSet={previewWidths.map((width) => `${project.imageBase}-${width}.webp ${width}w`).join(', ')}
          sizes="auto, (max-width: 580px) 92vw, (max-width: 950px) 45vw, min(30vw, 396px)"
          alt=""
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="project-card__body">
        <p className="project-card__category">{project.category}</p>
        <h3 id={project.id + '-title'}>
          <a className="project-card__link" href={`/projects/${project.id}`}>{project.name}</a>
        </h3>
        <p className="project-card__description">{project.description}</p>
        <div className="project-card__footer">
          <p>{project.technologies.join(' · ')}</p>
          {project.websiteUrl ? (
            <a className="project-card__action" href={project.websiteUrl} target="_blank" rel="noopener noreferrer"
              aria-label={`Visit ${project.name} (opens in a new tab)`}>
              <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
            </a>
          ) : (
            <span className="project-card__nolink">No public link</span>
          )}
        </div>
      </div>
    </article>
  )
}

export default function ProjectsGrid() {
  const [showAll, setShowAll] = useState(false)
  const firstExtra = useRef<HTMLElement>(null)

  // The button is gone once pressed: hand its focus to the first card it revealed.
  useEffect(() => {
    if (showAll) firstExtra.current?.focus({ preventScroll: true })
  }, [showAll])

  return (
    <section className="portfolio-section" id="projects" aria-labelledby="projects-title" tabIndex={-1}>
      <header className="portfolio-heading">
        <h2 id="projects-title" data-reveal="tracking">Projects</h2>
        <p data-reveal="up">Web apps, interfaces, and tools I’ve built.</p>
      </header>
      <div className="project-cards">
        {/* The extra cards are in the page from the start, so the scroll reveal knows them. */}
        {portfolioProjects.map((project, i) => (
          <ProjectCard key={project.id} project={project} hidden={!showAll && i >= INITIAL_COUNT}
            {...(i === INITIAL_COUNT && { ref: firstExtra, tabIndex: -1 })} />
        ))}
      </div>
      {!showAll && portfolioProjects.length > INITIAL_COUNT && (
        <div className="project-more" data-reveal="up">
          <button type="button" onClick={() => setShowAll(true)}>Show all {portfolioProjects.length} projects</button>
        </div>
      )}
    </section>
  )
}
