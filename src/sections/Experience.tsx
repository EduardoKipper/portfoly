import type { SectionProps } from './SectionProps'
import { useContent } from '../i18n/LocaleContext'
import { techIcon } from '../lib/techIcons'
import './Experience.css'

export function Experience({ titleAs: Title = 'h2' }: SectionProps) {
  const { experience } = useContent().home

  const [Role, Detail] = Title === 'h1' ? (['h2', 'h3'] as const) : (['h3', 'h4'] as const)

  return (
    <section id="experiencia" className="section" aria-labelledby="experiencia-titulo">
      <div className="container experience">
        <Title id="experiencia-titulo" className="experience__title">
          {experience.title}
        </Title>
        <ol className="experience__list">
          {experience.items.map((item) => (
            <li key={`${item.company}-${item.role}`}>
              {/* O cargo vem primeiro no HTML (leitor de tela e celular); no desktop a grade põe
                  período e empresa à esquerda. */}
              <article className="job">
                <Role className="job__role">{item.role}</Role>
                <div className="job__facts">
                  <p className="job__period">{item.period}</p>
                  <p className="job__company">{item.company}</p>
                </div>
                <div className="job__body">
                  <p className="lead">{item.summary}</p>
                  <div className="stack-2">
                    <Detail className="heading-4">{item.highlightsTitle}</Detail>
                    <ul className="job__highlights">
                      {item.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                  </div>
                  {item.tools.length > 0 && (
                    <div className="stack-2">
                      <Detail className="heading-4">{item.toolsTitle}</Detail>
                      <ul className="job__tools">
                        {item.tools.map((tool) => {
                          const Icon = techIcon(tool)
                          return (
                            <li key={tool}>
                              {Icon && (
                                <Icon
                                  size="1.5rem"
                                  className="icon"
                                  aria-hidden
                                  focusable={false}
                                />
                              )}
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
