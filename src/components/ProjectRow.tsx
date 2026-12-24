import type { IconType } from 'react-icons'
import { Link } from 'react-router'
import type { Project } from '../content/schema'
import { iconProps } from '../lib/iconProps'
import { splitValue } from '../lib/resultValue'
import { techIcon } from '../lib/techIcons'
import { useLocale } from '../i18n/LocaleContext'
import { projectPath } from '../i18n/locales'
import { ProjectCover } from './ProjectCover'
import './ProjectRow.css'

interface ProjectRowProps {
  project: Project
  headingLevel?: 'h2' | 'h3' | 'h4'
  active?: boolean
  onActivate?: () => void
}

/** Projeto na lista: o nome é o único link e a área clicável cobre a linha toda. */
export function ProjectRow({
  project,
  headingLevel: Heading = 'h3',
  active = false,
  onActivate,
}: ProjectRowProps) {
  const locale = useLocale()
  const result = project.results[0]

  return (
    <article className="project-row" data-active={active}>
      <Heading className="project-row__title">
        <Link
          to={projectPath(locale, project.slug)}
          className="project-row__link"
          onMouseEnter={onActivate}
          onFocus={onActivate}
        >
          {project.title}
        </Link>
      </Heading>
      <p className="project-row__meta">
        {project.category}
        {result && (
          <>
            <span className="project-row__slash" aria-hidden="true">
              {' / '}
            </span>
            <span>{result.value}</span>
          </>
        )}
      </p>
      <p className="project-row__summary">{project.summary}</p>
    </article>
  )
}

/** Resultado como número de ficha técnica: número enorme, unidade pequena ao lado. */
export function ProjectResult({ value }: { value: string }) {
  const parts = splitValue(value)
  if (!parts) return <p className="project-result project-result--text">{value}</p>

  return (
    <p className="project-result">
      {/* Leitores de tela recebem o valor inteiro, sem as quebras visuais. */}
      <span className="visually-hidden">{value}</span>
      <span aria-hidden="true">
        {parts.prefix && <span className="project-result__prefix">{parts.prefix}</span>}
        <span className="project-result__amount">{parts.amount}</span>
        {parts.unit && <span className="project-result__unit">{parts.unit}</span>}
      </span>
    </p>
  )
}

/** Prévia do projeto em foco. Só visual: o mesmo conteúdo está na lista e no detalhe. */
export function ProjectPreview({ project }: { project: Project }) {
  const result = project.results[0]
  // React e React Native usam o mesmo desenho; na prévia ele aparece uma vez só.
  const icons = [
    ...new Set(project.technologies.map(techIcon).filter((icon): icon is IconType => !!icon)),
  ]

  return (
    <div className="project-preview" aria-hidden="true">
      {/* A key recria o bloco a cada troca, o que reinicia a animação de entrada. */}
      <div className="project-preview__content" key={project.slug}>
        <p className="project-preview__category">{project.category}</p>
        {project.cover && <ProjectCover project={project} variant="thumb" />}
        {result && <ProjectResult value={result.value} />}
        <p className="project-preview__summary">{project.summary}</p>
        {icons.length > 0 && (
          <div className="project-preview__icons">
            {icons.map((Icon, index) => (
              <Icon key={index} {...iconProps} size="1.5rem" />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
