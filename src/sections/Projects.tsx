import { LayoutGroup } from 'motion/react'
import { useState } from 'react'
import { ProjectRow } from '../components/ProjectRow'
import { useContent } from '../i18n/LocaleContext'

export function Projects() {
  const { home, projects } = useContent()
  const featured = projects.items.filter((project) => project.featured)
  const others = projects.items.filter((project) => !project.featured)
  const [activeSlug, setActiveSlug] = useState<string | null>(null)

  return (
    <section id="projetos" className="section section--surface" aria-labelledby="projetos-titulo">
      <div className="container stack-6">
        <header className="section-heading">
          <h2 id="projetos-titulo">{home.projects.title}</h2>
          <p className="muted">{home.projects.intro}</p>
        </header>
        <LayoutGroup id="projetos">
          <div
            className="stack-6"
            onPointerLeave={() => setActiveSlug(null)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setActiveSlug(null)
            }}
          >
            <ul className="row-list">
              {featured.map((project) => (
                <li key={project.slug}>
                  <ProjectRow
                    project={project}
                    active={activeSlug === project.slug}
                    onActivate={setActiveSlug}
                  />
                </li>
              ))}
            </ul>
            {others.length > 0 && (
              <div className="stack-2">
                <h3>{home.projects.moreTitle}</h3>
                <ul className="row-list">
                  {others.map((project) => (
                    <li key={project.slug}>
                      <ProjectRow
                        project={project}
                        headingLevel="h4"
                        compact
                        active={activeSlug === project.slug}
                        onActivate={setActiveSlug}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </LayoutGroup>
      </div>
    </section>
  )
}
