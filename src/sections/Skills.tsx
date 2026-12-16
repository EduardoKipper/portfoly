import type { SectionProps } from './SectionProps'
import type { HomeContent } from '../content/schema'
import { useContent } from '../i18n/LocaleContext'
import { techIcon } from '../lib/techIcons'

type SkillLevel = NonNullable<HomeContent['skills']['groups'][number]['level']>

const levelValue: Record<SkillLevel, number> = { basic: 1, intermediate: 2, advanced: 3 }
const meterCells = [1, 2, 3] as const

export function Skills({ titleAs: Title = 'h2' }: SectionProps) {
  const { skills } = useContent().home

  return (
    <section id="competencias" className="section" aria-labelledby="competencias-titulo">
      <div className="container stack-6">
        <Title id="competencias-titulo">{skills.title}</Title>
        <ul className="card-grid card-grid--compact">
          {skills.groups.map((group) => (
            <li key={group.title}>
              <div className="card skill-group">
                <h3 className="skill-group__title">{group.title}</h3>
                {group.level && (
                  <p className="skill-group__level">
                    {/* Medidor de três células; o nível em texto vem logo ao lado. */}
                    <span className="skill-meter" aria-hidden="true">
                      {meterCells.map((cell) => (
                        <span
                          key={cell}
                          className="skill-meter__cell"
                          data-filled={cell <= levelValue[group.level!]}
                        />
                      ))}
                    </span>
                    {skills.levelLabels[group.level]}
                  </p>
                )}
                <ul className="tag-list">
                  {group.items.map((item) => {
                    const Icon = techIcon(item)
                    return (
                      <li key={item} className="tag tag--icon" translate="no">
                        {Icon && <Icon size="1rem" aria-hidden focusable={false} />}
                        {item}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
