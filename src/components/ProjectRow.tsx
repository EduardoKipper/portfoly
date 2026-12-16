import * as m from 'motion/react-m'
import { Link } from 'react-router'
import type { Project } from '../content/schema'
import { useContent, useLocale } from '../i18n/LocaleContext'
import { projectPath } from '../i18n/locales'
import './ProjectRow.css'

interface ProjectRowProps {
  project: Project
  headingLevel?: 'h3' | 'h4'
  compact?: boolean
  active: boolean
  onActivate: (slug: string) => void
}

/** Projeto como linha de uma listagem: o título é o único link e cobre a linha toda. */
export function ProjectRow({
  project,
  headingLevel = 'h3',
  compact = false,
  active,
  onActivate,
}: ProjectRowProps) {
  const locale = useLocale()
  const { site } = useContent()
  const Heading = headingLevel
  const result = project.results[0]

  return (
    <article
      className="project-row"
      data-compact={compact}
      onPointerEnter={() => onActivate(project.slug)}
      onFocus={() => onActivate(project.slug)}
    >
      {active && (
        <m.span
          className="project-row__indicator"
          layoutId="project-row-indicator"
          transition={{ type: 'spring', stiffness: 500, damping: 42 }}
        />
      )}
      <p className="project-row__category">{project.category}</p>
      <div className="project-row__main">
        <Heading className="project-row__title">
          <Link to={projectPath(locale, project.slug)} className="project-row__link">
            {project.title}
          </Link>
        </Heading>
        {!compact && <p className="muted">{project.summary}</p>}
      </div>
      <div className="project-row__side">
        {result && <p className="project-row__result">{result.value}</p>}
        <ul className="tag-list" aria-label={site.project.technologiesTitle}>
          {project.technologies.map((tech) => (
            <li key={tech} className="tag" translate="no">
              {tech}
            </li>
          ))}
        </ul>
      </div>
      <span className="project-row__cta" aria-hidden="true">
        {site.project.viewDetails} →
      </span>
    </article>
  )
}
