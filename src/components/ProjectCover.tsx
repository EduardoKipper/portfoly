import type { Project } from '../content/schema'
import { assetUrl } from '../lib/assetUrl'
import { useLocale } from '../i18n/LocaleContext'
import { CoverDiagram } from './projectCovers'
import './ProjectCover.css'

interface ProjectCoverProps {
  project: Project
  /** `thumb` esconde os textos do diagrama, que ficariam ilegíveis em miniatura. */
  variant?: 'full' | 'thumb'
}

/**
 * Capa do projeto: a imagem enviada, se houver; senão um diagrama gerado por projeto;
 * e, para um projeto sem diagrama, um bloco gráfico abstrato.
 */
export function ProjectCover({ project, variant = 'full' }: ProjectCoverProps) {
  const locale = useLocale()
  if (project.cover) {
    return (
      <img
        className="project-cover"
        data-variant={variant}
        src={assetUrl(project.cover.src)}
        alt={project.cover.alt}
        width={project.cover.width}
        height={project.cover.height}
        loading="lazy"
      />
    )
  }
  return (
    <div
      className="project-cover project-cover--abstract"
      data-variant={variant}
      aria-hidden="true"
    >
      <CoverDiagram slug={project.slug} locale={locale} />
    </div>
  )
}
