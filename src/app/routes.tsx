import type { RouteObject } from 'react-router'
import {
  defaultLocale,
  locales,
  localePrefix,
  pageSegments,
  projectsSegment,
} from '../i18n/locales'
import type { Locale, Page } from '../i18n/locales'
import { AboutPage } from '../pages/AboutPage'
import { ContactPage } from '../pages/ContactPage'
import { ExperiencePage } from '../pages/ExperiencePage'
import { HomePage } from '../pages/HomePage'
import { NotFoundPage } from '../pages/NotFoundPage'
import { ProjectPage } from '../pages/ProjectPage'
import { ProjectsPage } from '../pages/ProjectsPage'
import { LocaleLayout } from './LocaleLayout'

const pageElements: Record<Page, RouteObject['element']> = {
  projetos: <ProjectsPage />,
  sobre: <AboutPage />,
  experiencia: <ExperiencePage />,
  contato: <ContactPage />,
}

function localeRoute(locale: Locale): RouteObject {
  return {
    path: localePrefix[locale] || '/',
    element: <LocaleLayout locale={locale} />,
    children: [
      { index: true, element: <HomePage /> },
      ...(Object.keys(pageElements) as Page[]).map((page) => ({
        path: pageSegments[locale][page],
        element: pageElements[page],
      })),
      { path: `${projectsSegment[locale]}/:slug`, element: <ProjectPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  }
}

// O idioma padrão primeiro, para a raiz (/) nunca competir com /en.
export const routes: RouteObject[] = [
  defaultLocale,
  ...locales.filter((l) => l !== defaultLocale),
].map(localeRoute)
