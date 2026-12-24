import { useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { IconType } from 'react-icons'
import { FaArrowRight, FaCube } from 'react-icons/fa6'
import { Link } from 'react-router'
import type { SectionProps } from './SectionProps'
import { useContent, useLocale } from '../i18n/LocaleContext'
import { projectPath } from '../i18n/locales'
import { iconProps } from '../lib/iconProps'
import { techIcon, techKey } from '../lib/techIcons'
import './Skills.css'

/** Ícone da habilidade; um nome novo no painel, ainda sem ícone próprio, usa o genérico. */
const skillIcon = (name: string): IconType => techIcon(name) ?? FaCube

/** Posição na grade. O mesmo nome aparece em mais de um grupo, então o nome não basta. */
interface Slot {
  group: number
  item: number
}

/**
 * Índice do espaço mais próximo na linha de cima (-1) ou de baixo (1), pela posição na tela: o
 * número de colunas muda com a largura. Sem linha nessa direção, fica onde está.
 */
function verticalNeighbor(options: HTMLElement[], index: number, direction: 1 | -1): number {
  const rects = options.map((option) => option.getBoundingClientRect())
  const current = rects[index]
  // Sem layout (jsdom), anda um por vez.
  if (!current.height) return index + direction

  // Folga de meia altura: espaços da mesma linha podem estar deslocados por uma animação.
  const slack = current.height / 2
  const ahead = rects
    .map((rect, position) => ({
      position,
      rows: (rect.top - current.top) * direction,
      columns: Math.abs(rect.left - current.left),
    }))
    .filter(({ rows }) => rows > slack)
  if (ahead.length === 0) return index

  const nearestRow = Math.min(...ahead.map(({ rows }) => rows))
  return ahead
    .filter(({ rows }) => rows < nearestRow + slack)
    .reduce((best, option) => (option.columns < best.columns ? option : best)).position
}

/** Habilidades como um inventário: uma grade de ícones e o detalhe do item escolhido. */
export function Skills({ titleAs: Title = 'h2' }: SectionProps) {
  const locale = useLocale()
  const { home, projects } = useContent()
  const { skills } = home
  const [chosen, setChosen] = useState<Slot | null>(null)

  const projectsUsing = (name: string) =>
    projects.items.filter((project) =>
      project.technologies.some((technology) => techKey(technology) === techKey(name)),
    )

  // Antes da escolha, o primeiro item com projetos: o painel nunca nasce vazio.
  const slots = skills.groups.flatMap((group, groupIndex) =>
    group.items.map((name, item) => ({ group: groupIndex, item, name })),
  )
  const selected =
    slots.find((slot) => slot.group === chosen?.group && slot.item === chosen.item) ??
    slots.find((slot) => projectsUsing(slot.name).length > 0) ??
    slots[0]

  /*
   * As setas movem o foco e já selecionam. Entrar no grupo com Tab não seleciona: senão, passar
   * pelos outros grupos até os links do painel trocaria o item que a pessoa escolheu.
   */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>, slot: Slot) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const listbox = event.currentTarget.parentElement!
    const options = [...listbox.querySelectorAll<HTMLElement>('[role="option"]')]

    let target: number
    switch (event.key) {
      case 'ArrowRight':
        target = slot.item + 1
        break
      case 'ArrowLeft':
        target = slot.item - 1
        break
      case 'ArrowDown':
        target = verticalNeighbor(options, slot.item, 1)
        break
      case 'ArrowUp':
        target = verticalNeighbor(options, slot.item, -1)
        break
      case 'Home':
        target = 0
        break
      case 'End':
        target = options.length - 1
        break
      case 'Enter':
      case ' ':
        target = slot.item
        break
      default:
        return
    }

    event.preventDefault()
    target = Math.max(0, Math.min(target, options.length - 1))
    options[target].focus()
    setChosen({ group: slot.group, item: target })
  }

  return (
    <section id="competencias" className="section" aria-labelledby="competencias-titulo">
      <div className="container stack-6">
        <Title id="competencias-titulo">{skills.title}</Title>
        <div className="skills">
          <div className="skills__groups">
            {skills.groups.map((group, groupIndex) => {
              const titleId = `competencias-grupo-${groupIndex}`
              const tabStop = selected?.group === groupIndex ? selected.item : 0
              return (
                <div key={group.title} className="skill-group">
                  <h3 id={titleId} className="skill-group__title">
                    {group.title}
                  </h3>
                  <div
                    role="listbox"
                    aria-labelledby={titleId}
                    aria-orientation="horizontal"
                    className="skill-group__grid"
                  >
                    {group.items.map((name, item) => {
                      const Icon = skillIcon(name)
                      const slot = { group: groupIndex, item }
                      return (
                        <div
                          key={name}
                          role="option"
                          aria-selected={selected?.group === groupIndex && selected.item === item}
                          tabIndex={item === tabStop ? 0 : -1}
                          className="skill-slot"
                          // Seis colunas no desktop: a sequência recomeça a cada linha.
                          style={{ '--slot-step': item % 6 } as CSSProperties}
                          translate="no"
                          onClick={() => setChosen(slot)}
                          onKeyDown={(event) => handleKeyDown(event, slot)}
                        >
                          <Icon {...iconProps} size="2.5rem" className="icon skill-slot__icon" />
                          <span className="skill-slot__name">{name}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
          {selected && (
            <SkillDetail
              // Remonta a cada troca só o miolo animado; a região aria-live continua a mesma.
              slotKey={`${selected.group}-${selected.item}`}
              name={selected.name}
              icon={skillIcon(selected.name)}
              category={skills.groups[selected.group].title}
              usedIn={projectsUsing(selected.name).map(({ slug, title }) => ({
                title,
                path: projectPath(locale, slug),
              }))}
            />
          )}
        </div>
      </div>
    </section>
  )
}

interface SkillDetailProps {
  slotKey: string
  name: string
  icon: IconType
  category: string
  usedIn: { title: string; path: string }[]
}

/** Painel do item escolhido. No celular vira uma barra compacta presa ao rodapé da seção. */
function SkillDetail({ slotKey, name, icon: Icon, category, usedIn }: SkillDetailProps) {
  const { skills } = useContent().home

  return (
    <div className="skill-detail panel scene-dark">
      <div className="skill-detail__live" aria-live="polite" aria-atomic="true">
        <div key={slotKey} className="skill-detail__item">
          <div className="skill-detail__frame">
            <Icon {...iconProps} size="7rem" className="icon skill-detail__icon" />
          </div>
          <div className="skill-detail__heading">
            <p className="skill-detail__name" translate="no">
              {name}
            </p>
            <p className="skill-detail__group">{category}</p>
          </div>
          {usedIn.length > 0 && (
            <div className="skill-detail__used">
              <p id="competencias-usado-em" className="skill-detail__used-title">
                {skills.usedIn}
              </p>
              <ul aria-labelledby="competencias-usado-em" className="skill-detail__projects">
                {usedIn.map((project) => (
                  <li key={project.path}>
                    <Link to={project.path} className="skill-detail__link">
                      {project.title}
                      <FaArrowRight {...iconProps} size="1rem" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
      <p className="skill-detail__hint">{skills.hint}</p>
    </div>
  )
}
