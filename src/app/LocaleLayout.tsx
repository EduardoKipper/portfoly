import { LazyMotion, MotionConfig } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { CommandPalette } from '../components/CommandPalette'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { DocumentHead } from './DocumentHead'
import type { LayoutContext } from './layoutContext'
import { getContent } from '../i18n/content'
import { LocaleContext } from '../i18n/LocaleContext'
import { htmlLang, type Locale } from '../i18n/locales'
import { isPaletteShortcut } from '../lib/shortcut'

const loadMotionFeatures = () => import('../lib/motionFeatures').then((module) => module.default)

interface LocaleLayoutProps {
  locale: Locale
}

export function LocaleLayout({ locale }: LocaleLayoutProps) {
  const { site } = getContent(locale)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const openPalette = useCallback(() => setPaletteOpen(true), [])
  const closePalette = useCallback(() => setPaletteOpen(false), [])

  useEffect(() => {
    document.documentElement.lang = htmlLang[locale]
  }, [locale])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!isPaletteShortcut(event)) return
      event.preventDefault()
      setPaletteOpen((open) => !open)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <LocaleContext value={locale}>
      {/* Com "user", as animações do Motion respeitam prefers-reduced-motion. */}
      <LazyMotion features={loadMotionFeatures} strict>
        <MotionConfig reducedMotion="user">
          <a className="skip-link" href="#conteudo">
            {site.skipToContent}
          </a>
          <Header onOpenPalette={openPalette} />
          <main id="conteudo" tabIndex={-1}>
            <Outlet context={{ openPalette } satisfies LayoutContext} />
          </main>
          <Footer />
          <CommandPalette open={paletteOpen} onClose={closePalette} />
          <ScrollRestoration />
          <DocumentHead />
        </MotionConfig>
      </LazyMotion>
    </LocaleContext>
  )
}
