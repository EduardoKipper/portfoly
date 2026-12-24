import { FaFileArrowDown } from 'react-icons/fa6'
import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router'
import type { LayoutContext } from '../app/layoutContext'
import { LinkIcon } from '../components/icons'
import { PageLink } from '../components/PageLink'
import { useContent } from '../i18n/LocaleContext'
import { assetUrl } from '../lib/assetUrl'
import { iconProps } from '../lib/iconProps'
import { resumeUrl } from '../lib/resumeUrl'
import { useShortcutLabel } from '../lib/shortcut'
import { techIcon } from '../lib/techIcons'
import { buildNameTypingScript } from './typingScript'
import './Hero.css'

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
    // Sem movimento, o nome completo da fase "pending" já é o estado final (ver Hero.css).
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

/** Uma palavra do nome por linha, com o cursor depois da última letra digitada. */
function NameWords({ text, caret = false }: { text: string; caret?: boolean }) {
  const words = text.split(' ')
  return words.map((word, index) => (
    <span key={index} className="hero__word">
      {word}
      {caret && index === words.length - 1 && <span className="hero__caret" />}
    </span>
  ))
}

/** Capa: a foto ocupa o painel inteiro e o nome se digita por cima dela. */
export function Hero() {
  const { site, home } = useContent()
  const { openPalette } = useOutletContext<LayoutContext>()
  const { hero, contact } = home
  const { terminal } = hero
  const name = site.brand.name
  const typing = useNameTyping(name)
  const shortcut = useShortcutLabel()

  return (
    <section
      id="inicio"
      className="hero panel scene-dark"
      aria-labelledby="inicio-titulo"
      data-phase={typing.phase}
    >
      {hero.photo && (
        <img
          className="hero__photo"
          src={assetUrl(hero.photo.src)}
          alt={hero.photo.alt}
          width={hero.photo.width}
          height={hero.photo.height}
          // O tamanho do arquivo limita o da foto na tela: esticada, ela perde nitidez.
          style={{
            ['--file-width' as string]: `${hero.photo.width}px`,
            ['--file-height' as string]: `${hero.photo.height}px`,
          }}
          fetchPriority="high"
        />
      )}

      <div className="container hero__inner">
        <div className="hero__main">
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

          <p className="hero__role" aria-hidden="true">
            {hero.role}
          </p>
          <p className="hero__summary">{hero.summary}</p>

          <div className="hero__actions">
            <a
              href={resumeUrl(site)}
              className="button button--primary button--large"
              download={site.resume.fileName}
            >
              <FaFileArrowDown {...iconProps} />
              {site.resume.label}
            </a>
            <PageLink
              anchor={hero.primaryAction.anchor}
              className="button button--secondary button--large"
            >
              {hero.primaryAction.label}
            </PageLink>
            <ul className="hero__links">
              {contact.links.map((link) => (
                <li key={link.url}>
                  <a href={link.url} aria-label={link.label} title={link.label}>
                    <LinkIcon url={link.url} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="hero__strip">
          <dl className="hero__facts">
            <div className="hero__fact">
              <dt>{terminal.locationKey}</dt>
              <dd>{hero.location}</dd>
            </div>
            <div className="hero__fact">
              <dt>{terminal.stackKey}</dt>
              <dd translate="no">
                <ul className="hero__stack" aria-label={hero.stackLabel}>
                  {hero.stack.map((item) => {
                    const Icon = techIcon(item)
                    return (
                      <li key={item}>
                        {Icon && <Icon size="1.125rem" aria-hidden focusable={false} />}
                        {item}
                      </li>
                    )
                  })}
                </ul>
              </dd>
            </div>
          </dl>
          <button type="button" className="hero__command" onClick={openPalette}>
            {site.palette.placeholder}
            <kbd className="key">{shortcut}</kbd>
          </button>
        </div>
      </div>
    </section>
  )
}
