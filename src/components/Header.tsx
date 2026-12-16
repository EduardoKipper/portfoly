import { DownloadSimple, MagnifyingGlass } from '@phosphor-icons/react/ssr'
import * as m from 'motion/react-m'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useContent, useLocale } from '../i18n/LocaleContext'
import { homePath } from '../i18n/locales'
import { assetUrl } from '../lib/assetUrl'
import { useShortcutLabel } from '../lib/shortcut'
import { useActiveSection } from '../lib/useActiveSection'
import { iconProps } from '../lib/iconProps'
import { LanguageSwitch } from './LanguageSwitch'
import { ScrollProgress } from './ScrollProgress'
import { SectionLink } from './SectionLink'
import './Header.css'

interface HeaderProps {
  onOpenPalette: () => void
}

export function Header({ onOpenPalette }: HeaderProps) {
  const locale = useLocale()
  const { site } = useContent()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const shortcut = useShortcutLabel()

  const isHome = pathname.replace(/(.)\/$/, '$1') === homePath(locale)
  const anchors = site.navigation.items.map((item) => item.anchor)
  const activeSection = useActiveSection(anchors, isHome)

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
          <MagnifyingGlass {...iconProps} />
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
                const isActive = item.anchor === activeSection
                return (
                  <li key={item.anchor}>
                    <SectionLink
                      anchor={item.anchor}
                      onClick={closeMenu}
                      ariaCurrent={isActive ? 'location' : undefined}
                    >
                      {isActive && (
                        <m.span
                          className="site-header__indicator"
                          layoutId="nav-indicator"
                          transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                        />
                      )}
                      <span className="site-header__nav-label">{item.label}</span>
                    </SectionLink>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="site-header__actions">
            <LanguageSwitch onChange={closeMenu} />
            {site.resume.file && (
              <a href={assetUrl(site.resume.file)} className="button button--secondary" download>
                <DownloadSimple {...iconProps} />
                {site.resume.label}
              </a>
            )}
          </div>
        </div>
      </div>
      <ScrollProgress />
    </header>
  )
}
