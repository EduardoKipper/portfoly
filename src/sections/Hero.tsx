import { FaFolderOpen } from 'react-icons/fa6'
import { useEffect, useState } from 'react'
import { iconProps } from '../lib/iconProps'
import { WhatsappIcon } from '../components/icons'
import { SectionLink } from '../components/SectionLink'
import { useContent } from '../i18n/LocaleContext'
import { assetUrl } from '../lib/assetUrl'
import { buildNameTypingScript } from './typingScript'

type TypingPhase = 'pending' | 'typing' | 'done'

// A digitação roda uma vez por visita: voltar à página ou trocar de idioma mostra o nome pronto.
let hasTyped = false

/**
 * Digita o nome com um erro proposital que é apagado e corrigido.
 * O HTML pré-renderizado e a hidratação usam o nome completo (fase "pending"); a animação só
 * começa no navegador. Sem movimento (prefers-reduced-motion) o nome aparece pronto.
 */
function useNameTyping(name: string) {
  const [state, setState] = useState<{ text: string; phase: TypingPhase }>(() => ({
    text: name,
    phase: hasTyped ? 'done' : 'pending',
  }))

  useEffect(() => {
    const reduceMotion =
      typeof window.matchMedia !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // Sem movimento, o nome completo da fase "pending" já é o estado final (ver sections.css).
    if (hasTyped || reduceMotion) return

    const { frames, duration } = buildNameTypingScript(name)
    const clear = window.setTimeout(() => setState({ text: '', phase: 'typing' }), 0)
    const timers = frames.map((frame) =>
      window.setTimeout(() => setState({ text: frame.text, phase: 'typing' }), frame.at),
    )
    timers.push(
      clear,
      window.setTimeout(() => {
        hasTyped = true
        setState({ text: name, phase: 'done' })
      }, duration),
    )
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [name])

  return state
}

/** Palavras do nome em blocos, para quebrar uma por linha em telas estreitas. */
function NameWords({ text, caret = false }: { text: string; caret?: boolean }) {
  const words = text.split(' ')
  return words.map((word, index) => (
    <span key={index} className="hero__word">
      {word}
      {caret && index === words.length - 1 && <span className="hero__caret" />}
    </span>
  ))
}

export function Hero() {
  const { site, home } = useContent()
  const { hero } = home
  const { whatsapp } = home.contact
  const { terminal } = hero
  const name = site.brand.name
  const typing = useNameTyping(name)

  const rows = [
    { key: terminal.roleKey, value: hero.role },
    { key: terminal.locationKey, value: hero.location },
    { key: terminal.summaryKey, value: hero.summary },
    { key: terminal.stackKey, value: hero.stack.join(', '), translate: 'no' as const },
  ]

  return (
    <section
      id="inicio"
      className="section hero"
      aria-labelledby="inicio-titulo"
      data-phase={typing.phase}
    >
      <div className="container hero__inner">
        <p className="hero__prompt" aria-hidden="true" translate="no">
          {terminal.prompt}
        </p>

        <h1 id="inicio-titulo" className="hero__name">
          <span className="visually-hidden">
            {name}, {hero.role}
          </span>
          <span className="hero__name-stack" aria-hidden="true">
            {/* Camada invisível com o nome inteiro: reserva o espaço e evita saltos. */}
            <span className="hero__name-ghost">
              <NameWords text={name} />
            </span>
            <span className="hero__name-typed">
              <NameWords text={typing.text} caret />
            </span>
          </span>
        </h1>

        <div className="hero__body">
          <div className="hero__details">
            <dl className="hero__output">
              {rows.map((row) => (
                <div key={row.key} className="hero__row hero__reveal">
                  <dt>{row.key}</dt>
                  <dd translate={row.translate}>{row.value}</dd>
                </div>
              ))}
            </dl>
            <div className="hero__actions hero__reveal">
              <a href={whatsapp.url} className="button button--primary button--large">
                <WhatsappIcon />
                {whatsapp.label}
              </a>
              <SectionLink
                anchor={hero.primaryAction.anchor}
                className="button button--secondary button--large"
              >
                <FaFolderOpen {...iconProps} />
                {hero.primaryAction.label}
              </SectionLink>
            </div>
          </div>

          {hero.photo && (
            <figure className="hero__portrait">
              <img
                className="hero__photo"
                src={assetUrl(hero.photo.src)}
                alt={hero.photo.alt}
                width={hero.photo.width}
                height={hero.photo.height}
                fetchPriority="high"
              />
              <span className="hero__scanline" aria-hidden="true" />
            </figure>
          )}
        </div>
      </div>
    </section>
  )
}
