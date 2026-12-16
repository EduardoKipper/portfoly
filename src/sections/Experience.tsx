import type { SectionProps } from './SectionProps'
import { useContent } from '../i18n/LocaleContext'
import { techIcon } from '../lib/techIcons'

export function Experience({ titleAs: Title = 'h2' }: SectionProps) {
  const { experience } = useContent().home

  const [Role, Detail] = Title === 'h1' ? (['h2', 'h3'] as const) : (['h3', 'h4'] as const)

  return (
    <section
      id="experiencia"
      className="section section--surface"
      aria-labelledby="experiencia-titulo"
    >
      <div className="container stack-6">
        <Title id="experiencia-titulo">{experience.title}</Title>
        <ol className="timeline">
          {experience.items.map((item) => (
            <li key={`${item.company}-${item.role}`} className="timeline__item">
              <article className="experience">
                <header className="experience__header">
                  <div>
                    <Role className="heading-3">{item.role}</Role>
                    <p className="experience__company">{item.company}</p>
                  </div>
                  <p className="meta">{item.period}</p>
                </header>
                <p className="muted">{item.summary}</p>
                <div className="split split--tight">
                  <div className="stack-2">
                    <Detail className="heading-4">{item.highlightsTitle}</Detail>
                    <ul className="marker-list">
                      {item.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  </div>
                  {item.tools.length > 0 && (
                    <div className="stack-2">
                      <Detail className="heading-4">{item.toolsTitle}</Detail>
                      <ul className="tag-list">
                        {item.tools.map((tool) => {
                          const Icon = techIcon(tool)
                          return (
                            <li key={tool} className="tag tag--icon">
                              {Icon && <Icon size="1rem" aria-hidden focusable={false} />}
                              {tool}
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
