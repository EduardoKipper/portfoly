import type { SectionProps } from './SectionProps'
import { ProjectRow } from '../components/ProjectRow'
import { useContent } from '../i18n/LocaleContext'

export function Projects({ titleAs: Title = 'h2' }: SectionProps) {
  const { home, projects } = useContent()
  const featured = projects.items.filter((project) => project.featured)
  const others = projects.items.filter((project) => !project.featured)

  // Sob um h1 os subtítulos descem um nível a menos, para a hierarquia não pular o h2.
  const [Sub, rowLevel, compactLevel] =
    Title === 'h1' ? (['h2', 'h2', 'h3'] as const) : (['h3', 'h3', 'h4'] as const)

  return (
    <section id="projetos" className="section section--surface" aria-labelledby="projetos-titulo">
      <div className="container stack-6">
        <header className="section-heading">
          <Title id="projetos-titulo">{home.projects.title}</Title>
          <p className="muted">{home.projects.intro}</p>
        </header>
        <ul className="row-list">
          {featured.map((project) => (
            <li key={project.slug}>
              <ProjectRow project={project} headingLevel={rowLevel} />
            </li>
          ))}
        </ul>
        {others.length > 0 && (
          <div className="stack-2">
            <Sub className="heading-3">{home.projects.moreTitle}</Sub>
            <ul className="row-list">
              {others.map((project) => (
                <li key={project.slug}>
                  <ProjectRow project={project} headingLevel={compactLevel} compact />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
