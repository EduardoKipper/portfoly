import { FaMagnifyingGlass } from 'react-icons/fa6'
import * as m from 'motion/react-m'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useContent, useLocale } from '../i18n/LocaleContext'
import { anchorTarget, homePath } from '../i18n/locales'
import { useShortcutLabel } from '../lib/shortcut'
import { iconProps } from '../lib/iconProps'
import { WhatsappIcon } from './icons'
import { LanguageSwitch } from './LanguageSwitch'
import { ScrollProgress } from './ScrollProgress'
import { PageLink } from './PageLink'
import './Header.css'

interface HeaderProps {
  onOpenPalette: () => void
}

export function Header({ onOpenPalette }: HeaderProps) {
  const locale = useLocale()
  const { site, home } = useContent()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const shortcut = useShortcutLabel()

  // O item ativo é a página aberta; o detalhe de um projeto também marca "Projetos".
  const current = pathname.replace(/(.)\/$/, '$1')
  const isActivePage = (anchor: (typeof site.navigation.items)[number]['anchor']) => {
    const { pathname: itemPath } = anchorTarget(locale, anchor)
    return current === itemPath || current.startsWith(`${itemPath}/`)
  }

  useEffect(() => {
    if (!menuOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to={homePath(locale)} className="site-header__brand" onClick={closeMenu}>
          <span aria-hidden="true" className="site-header__monogram">
            {site.brand.monogram}
          </span>
          <span className="site-header__name">{site.brand.name}</span>
          <span className="cursor site-header__cursor" aria-hidden="true" />
        </Link>

        <button
          type="button"
          className="site-header__search"
          aria-haspopup="dialog"
          aria-keyshortcuts="Control+K Meta+K"
          onClick={() => {
            closeMenu()
            onOpenPalette()
          }}
        >
          <FaMagnifyingGlass {...iconProps} />
          <span>{site.palette.button}</span>
          <kbd className="site-header__kbd" aria-hidden="true">
            {shortcut}
          </kbd>
        </button>

        <button
          ref={toggleRef}
          type="button"
          className="site-header__toggle"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="site-header__toggle-icon" aria-hidden="true" />
          <span className="visually-hidden">
            {menuOpen ? site.header.closeMenu : site.header.openMenu}
          </span>
        </button>
        <div id={menuId} className="site-header__menu" data-open={menuOpen}>
          <nav aria-label={site.navigation.label}>
            <ul className="site-header__nav">
              {site.navigation.items.map((item) => {
                const isActive = isActivePage(item.anchor)
                return (
                  <li key={item.anchor}>
                    <PageLink
                      anchor={item.anchor}
                      onClick={closeMenu}
                      ariaCurrent={isActive ? 'page' : undefined}
                    >
                      {isActive && (
                        <m.span
                          className="site-header__indicator"
                          layoutId="nav-indicator"
                          transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                        />
                      )}
                      <span className="site-header__nav-label">{item.label}</span>
                    </PageLink>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="site-header__actions">
            <LanguageSwitch onChange={closeMenu} />
            <a href={home.contact.whatsapp.url} className="button button--primary">
              <WhatsappIcon />
              {home.contact.whatsapp.label}
            </a>
          </div>
        </div>
      </div>
      <ScrollProgress />
    </header>
  )
}
