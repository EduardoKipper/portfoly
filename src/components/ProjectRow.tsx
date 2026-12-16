import { FaArrowRight } from 'react-icons/fa6'
import { Link } from 'react-router'
import type { Project } from '../content/schema'
import { iconProps } from '../lib/iconProps'
import { useContent, useLocale } from '../i18n/LocaleContext'
import { projectPath } from '../i18n/locales'
import { ProjectCover } from './ProjectCover'
import './ProjectRow.css'

interface ProjectRowProps {
  project: Project
  headingLevel?: 'h2' | 'h3' | 'h4'
  compact?: boolean
}

/** Projeto como linha de uma listagem: o título é o único link e cobre a linha toda. */
export function ProjectRow({ project, headingLevel = 'h3', compact = false }: ProjectRowProps) {
  const locale = useLocale()
  const { site } = useContent()
  const Heading = headingLevel
  const result = project.results[0]
  // A capa só aparece quando há imagem e a linha não é compacta.
  const hasCover = Boolean(project.cover) && !compact

  return (
    <article className="project-row" data-compact={compact} data-cover={hasCover}>
      {hasCover && (
        <div className="project-row__cover">
          <ProjectCover project={project} variant="thumb" />
        </div>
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
        {site.project.viewDetails}
        <FaArrowRight {...iconProps} />
      </span>
    </article>
  )
}
