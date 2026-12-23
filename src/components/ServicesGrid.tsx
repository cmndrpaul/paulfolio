import { CheckCircle } from '@/components/slab'
import WorkflowProcess from '@/components/WorkflowProcess'
import { SERVICES } from '@/data/services'

export default function ServicesGrid() {
  return (
    <section className="portfolio-section" id="services" aria-labelledby="services-title" tabIndex={-1}>
      <header className="portfolio-heading">
        <h2 id="services-title" data-reveal="tracking">Services</h2>
        <p data-reveal="up">Web development, graphic design, and video editing.</p>
      </header>
      <ul className="portfolio-service-cards" role="list">
        {SERVICES.map(({ title, description, bullets }) => (
          <li className="portfolio-service-card" data-reveal="stagger" key={title}>
            <h3>{title}</h3>
            <p>{description}</p>
            <ul role="list">
              {bullets.map((bullet) => (
                <li key={bullet}><CheckCircle size={17} aria-hidden="true" />{bullet}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <WorkflowProcess />
    </section>
  )
}
