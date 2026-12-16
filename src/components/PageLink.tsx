import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { HomeContent } from '../content/schema'
import { useLocale } from '../i18n/LocaleContext'
import { anchorTarget } from '../i18n/locales'

type Anchor = HomeContent['hero']['primaryAction']['anchor']

interface PageLinkProps {
  anchor: Anchor
  className?: string
  onClick?: () => void
  ariaCurrent?: 'page'
  children: ReactNode
}

/** Link para uma página do site (ou uma seção dentro dela), funcionando a partir de qualquer rota. */
export function PageLink({ anchor, className, onClick, ariaCurrent, children }: PageLinkProps) {
  const locale = useLocale()
  return (
    <Link
      to={anchorTarget(locale, anchor)}
      className={className}
      onClick={onClick}
      aria-current={ariaCurrent}
    >
      {children}
    </Link>
  )
}
