import { useCallback, useEffect, useRef, useState } from 'react'
import { FaArrowRight } from 'react-icons/fa6'
import { Link } from 'react-router'
import { useContent, useLocale } from '../i18n/LocaleContext'
import { projectPath } from '../i18n/locales'
import { iconProps } from '../lib/iconProps'
import { countsPeople, numericAmount, splitValue } from '../lib/resultValue'
import { ProductionLine, type Station } from './ProductionLine'
import './Highlights.css'

/** Início e fim da rolagem, em estações: começa antes da primeira para ela também se montar. */
const START = -0.55
const END_MARGIN = 0.12

const clamp = (value: number, min = 0, max = 1) => Math.min(Math.max(value, min), max)
const smooth = (value: number) => value * value * (3 - 2 * value)

/** Mais itens do que isso virariam pontinhos ilegíveis no desenho; o número em texto não muda. */
const MAX_PIECES = 25

/** Pessoas viram consoles; os outros resultados alternam entre máquina e pilha. */
function stationsFor(values: string[]): Station[] {
  let others = 0
  return values.map((value) => {
    const amount = clamp(Math.round(numericAmount(value) ?? 1), 1, MAX_PIECES)
    if (countsPeople(value)) return { kind: 'team', amount }
    others += 1
    return { kind: others % 2 === 1 ? 'machine' : 'stack', amount }
  })
}

/** Quanto há para rolar e em que ponto da página o palco começa a ficar fixo. */
function measure(node: HTMLElement) {
  const stage = node.firstElementChild as HTMLElement
  const stickyTop = parseFloat(getComputedStyle(stage).top) || 0
  return {
    travel: node.offsetHeight - stage.offsetHeight,
    start: window.scrollY + node.getBoundingClientRect().top - stickyTop,
  }
}

/**
 * Liga a rolagem à cena: escreve --s (posição na linha) e --cam (câmera) no elemento e devolve
 * a estação ativa. Na versão estática (sem JavaScript, movimento reduzido ou janela baixa) a
 * estação é nula e o CSS mostra a linha pronta e a lista inteira.
 */
function useLineScroll(count: number) {
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    const node = ref.current
    if (!node || typeof window.matchMedia !== 'function') return
    if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return

    let frame = 0
    const update = () => {
      frame = 0
      const { travel, start } = measure(node)
      if (travel <= 0) {
        node.style.removeProperty('--s')
        node.style.removeProperty('--cam')
        setActive(null)
        return
      }
      const progress = clamp((window.scrollY - start) / travel)
      const s = START + progress * (count - END_MARGIN - START)

      let camera = 0
      for (let index = 1; index < count; index += 1)
        camera += smooth(clamp((s - index + 0.32) / 0.4))
      node.style.setProperty('--s', s.toFixed(4))
      node.style.setProperty('--cam', camera.toFixed(4))
      setActive(clamp(Math.floor(s + 0.14), 0, count - 1))
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    request()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [count])

  /** Rola até a estação, para quem chega ao link dela pelo teclado. */
  const goTo = useCallback(
    (index: number) => {
      const node = ref.current
      if (!node) return
      const { travel, start } = measure(node)
      if (travel <= 0) return
      const progress = (index + 0.6 - START) / (count - END_MARGIN - START)
      window.scrollTo({ top: start + progress * travel })
    },
    [count],
  )

  return { ref, active, goTo }
}

/** Resultados em destaque: a rolagem percorre uma linha de produção com uma estação por resultado. */
export function Highlights() {
  const locale = useLocale()
  const { highlights } = useContent().home
  const { items } = highlights
  const { ref, active, goTo } = useLineScroll(items.length)

  return (
    <section
      ref={ref}
      id="resultados"
      className="line"
      aria-labelledby="resultados-titulo"
      style={{ ['--count' as string]: items.length }}
    >
      <div className="line__stage">
        <div className="line__scene">
          <ProductionLine stations={stationsFor(items.map((item) => item.value))} />
        </div>

        <div className="container line__content">
          <h2 id="resultados-titulo" className="line__title">
            {highlights.title}
          </h2>
          <ul className="line__list">
            {items.map((item, index) => {
              const parts = splitValue(item.value)
              return (
                <li
                  key={index}
                  className="line__result"
                  data-active={active === null ? undefined : active === index}
                >
                  <p className="line__value">
                    <span className="visually-hidden">{item.value}</span>
                    {parts ? (
                      <span className="line__figure" aria-hidden="true">
                        {parts.prefix && <span className="line__prefix">{parts.prefix}</span>}
                        <span className="line__number">{parts.amount}</span>
                        {parts.unit && <span className="line__unit">{parts.unit}</span>}
                      </span>
                    ) : (
                      <span className="line__text" aria-hidden="true">
                        {item.value}
                      </span>
                    )}
                  </p>
                  <p className="line__label">{item.label}</p>
                  {item.projectSlug ? (
                    <Link
                      to={projectPath(locale, item.projectSlug)}
                      className="line__link"
                      onFocus={(event) => {
                        // Só com foco de teclado: um clique não pode mover a página.
                        if (event.currentTarget.matches(':focus-visible')) goTo(index)
                      }}
                    >
                      {item.context}
                      <FaArrowRight {...iconProps} />
                    </Link>
                  ) : (
                    <p className="muted">{item.context}</p>
                  )}
                </li>
              )
            })}
          </ul>
          <div className="line__steps" aria-hidden="true">
            {items.map((_, index) => (
              <span key={index} data-active={active === index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
