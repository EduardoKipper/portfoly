import { useEffect, useRef, useState } from 'react'
import { FaArrowRight, FaUser } from 'react-icons/fa6'
import { Link } from 'react-router'
import { useContent, useLocale } from '../i18n/LocaleContext'
import { projectPath } from '../i18n/locales'
import { iconProps } from '../lib/iconProps'
import './Highlights.css'

/** Separa o valor em prefixo, número e sufixo: "Cerca de 8 h/quinzena" → "Cerca de ", 8, " h/quinzena". */
function splitValue(value: string) {
  const match = /^(\D*)(\d+)(.*)$/.exec(value)
  if (!match) return null
  return { prefix: match[1].trim(), amount: Number(match[2]), suffix: match[3].trim() }
}

type Kind = 'hours' | 'people' | 'none'

function kindOf(value: string): Kind {
  if (/\bh\b|\bh\//i.test(value)) return 'hours'
  if (/pessoas|people/i.test(value)) return 'people'
  return 'none'
}

/** Número que sobe de 0 até o valor quando entra na tela. Sem movimento ou sem JS, mostra o final. */
function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(to)

  useEffect(() => {
    const node = ref.current
    const reduceMotion =
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!node || reduceMotion || typeof IntersectionObserver === 'undefined') return

    let frame = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        const duration = 900
        const start = performance.now()
        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1)
          setShown(Math.round(to * (1 - (1 - progress) ** 3)))
          if (progress < 1) frame = requestAnimationFrame(tick)
        }
        setShown(0)
        frame = requestAnimationFrame(tick)
      },
      { threshold: 0.6 },
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [to])

  return <span ref={ref}>{shown}</span>
}

/** Uma célula por hora economizada, ou um ícone por pessoa da equipe. Decorativo: o número já diz tudo. */
function Meter({ kind, amount }: { kind: Kind; amount: number }) {
  if (kind === 'none') return null
  const cells = Array.from({ length: amount }, (_, index) => index)
  return (
    <div className="highlights__meter" data-kind={kind} aria-hidden="true">
      {cells.map((index) => (
        <span key={index} className="highlights__cell" style={{ ['--i' as string]: index }}>
          {kind === 'people' && <FaUser {...iconProps} className="icon" />}
        </span>
      ))}
    </div>
  )
}

export function Highlights() {
  const locale = useLocale()
  const { highlights } = useContent().home

  return (
    <section id="resultados" className="section highlights" aria-labelledby="resultados-titulo">
      <div className="container stack-6">
        <h2 id="resultados-titulo">{highlights.title}</h2>
        <ul className="highlights__list">
          {highlights.items.map((item) => {
            const parts = splitValue(item.value)
            const kind = kindOf(item.value)
            return (
              <li key={item.value} className="highlights__item">
                <p className="highlights__value">
                  <span className="visually-hidden">{item.value}</span>
                  <span aria-hidden="true">
                    {parts ? (
                      <>
                        {parts.prefix && (
                          <span className="highlights__aux highlights__aux--prefix">
                            {parts.prefix}
                          </span>
                        )}
                        <span className="highlights__number">
                          <CountUp to={parts.amount} />
                        </span>
                        {parts.suffix && <span className="highlights__aux"> {parts.suffix}</span>}
                      </>
                    ) : (
                      item.value
                    )}
                  </span>
                </p>
                {parts && <Meter kind={kind} amount={parts.amount} />}
                <p className="highlights__label">{item.label}</p>
                {item.projectSlug ? (
                  <Link to={projectPath(locale, item.projectSlug)} className="highlights__link">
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
      </div>
    </section>
  )
}
