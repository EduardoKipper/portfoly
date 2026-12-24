import type { Project } from '../content/schema'
import { assetUrl } from '../lib/assetUrl'
import './ProjectCover.css'

interface ProjectCoverProps {
  project: Project
  /** Na prévia da lista a capa é uma miniatura; no detalhe ocupa a largura toda. */
  variant?: 'full' | 'thumb'
}

/** Capa do projeto: a imagem enviada pelo painel. Sem imagem, não mostra nada. */
export function ProjectCover({ project, variant = 'full' }: ProjectCoverProps) {
  if (!project.cover) return null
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
