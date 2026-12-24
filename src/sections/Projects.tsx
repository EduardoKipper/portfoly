import { useEffect, useRef, useState } from 'react'
import type { SectionProps } from './SectionProps'
import { ProjectPreview, ProjectRow } from '../components/ProjectRow'
import type { Project } from '../content/schema'
import { useContent } from '../i18n/LocaleContext'
import './Projects.css'

export function Projects({ titleAs: Title = 'h2' }: SectionProps) {
  const { home, projects } = useContent()
  const featured = projects.items.filter((project) => project.featured)
  const others = projects.items.filter((project) => !project.featured)
  const first = featured[0] ?? projects.items[0]

  const sectionRef = useRef<HTMLElement>(null)
  const [activeSlug, setActiveSlug] = useState(first.slug)
  const active = projects.items.find((project) => project.slug === activeSlug) ?? first

  // Leva o disco de luz até a altura do projeto ativo, também quando a janela muda de tamanho.
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const placeLight = () => {
      const row = section.querySelector<HTMLElement>('[data-active="true"]')
      if (!row) return
      section.style.setProperty('--light-y', `${row.offsetTop + row.offsetHeight / 2}px`)
    }
    placeLight()
    window.addEventListener('resize', placeLight)
    return () => window.removeEventListener('resize', placeLight)
  }, [activeSlug])

  // Sob um h1 os subtítulos descem um nível a menos, para a hierarquia não pular o h2.
  const [Sub, featuredLevel, otherLevel] =
    Title === 'h1' ? (['h2', 'h2', 'h3'] as const) : (['h3', 'h3', 'h4'] as const)

  const renderRows = (items: Project[], headingLevel: 'h2' | 'h3' | 'h4') => (
    <ul className="projects__list">
      {items.map((project) => (
        <li key={project.slug}>
          <ProjectRow
            project={project}
            headingLevel={headingLevel}
            active={project === active}
            onActivate={() => setActiveSlug(project.slug)}
          />
        </li>
      ))}
    </ul>
  )

  return (
    <section
      id="projetos"
      ref={sectionRef}
      className="panel scene-dark projects"
      aria-labelledby="projetos-titulo"
    >
      <div className="projects__light" aria-hidden="true" />
      <div className="container projects__layout">
        <div className="projects__identity">
          <header className="projects__header">
            <Title id="projetos-titulo" className="projects__title">
              {home.projects.title}
            </Title>
            <p className="projects__intro">{home.projects.intro}</p>
          </header>
          <ProjectPreview project={active} />
        </div>
        <div className="projects__index">
          {renderRows(featured, featuredLevel)}
          {others.length > 0 && (
            <>
              <Sub className="projects__subtitle">{home.projects.moreTitle}</Sub>
              {renderRows(others, otherLevel)}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
