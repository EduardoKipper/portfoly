export const locales = ['pt', 'en'] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'pt'

/** Valor do atributo `lang` do documento para cada idioma. */
export const htmlLang: Record<Locale, string> = {
  pt: 'pt-BR',
  en: 'en',
}

/** Prefixo de URL de cada idioma. O idioma padrão fica na raiz. */
export const localePrefix: Record<Locale, string> = {
  pt: '',
  en: '/en',
}

/** Segmento da rota de detalhe de projeto em cada idioma. */
export const projectsSegment: Record<Locale, string> = {
  pt: 'projetos',
  en: 'projects',
}

/** Páginas do site além da inicial e do detalhe de projeto. Cada uma é uma rota própria. */
export const pages = ['projetos', 'sobre', 'experiencia', 'contato'] as const

export type Page = (typeof pages)[number]

/** Segmento de URL de cada página em cada idioma. */
export const pageSegments: Record<Locale, Record<Page, string>> = {
  pt: { projetos: 'projetos', sobre: 'sobre', experiencia: 'experiencia', contato: 'contato' },
  en: { projetos: 'projects', sobre: 'about', experiencia: 'experience', contato: 'contact' },
}

export function homePath(locale: Locale): string {
  return localePrefix[locale] || '/'
}

export function pagePath(locale: Locale, page: Page): string {
  return `${localePrefix[locale]}/${pageSegments[locale][page]}`
}

export function projectPath(locale: Locale, slug: string): string {
  return `${localePrefix[locale]}/${projectsSegment[locale]}/${slug}`
}

/** Identificador de destino do conteúdo: uma página, a inicial ou uma seção dentro de uma página. */
export type Anchor = 'inicio' | Page | 'competencias' | 'formacao' | 'alem'

/** Página e âncora (opcional) onde cada destino vive. Competências e formação são seções de páginas. */
const anchorTargets: Record<Anchor, { page: Page | null; hash?: string }> = {
  inicio: { page: null },
  projetos: { page: 'projetos' },
  sobre: { page: 'sobre' },
  experiencia: { page: 'experiencia' },
  contato: { page: 'contato' },
  competencias: { page: 'sobre', hash: '#competencias' },
  alem: { page: 'sobre', hash: '#alem' },
  formacao: { page: 'experiencia', hash: '#formacao' },
}

export function anchorTarget(locale: Locale, anchor: Anchor): { pathname: string; hash?: string } {
  const { page, hash } = anchorTargets[anchor]
  return { pathname: page ? pagePath(locale, page) : homePath(locale), hash }
}

/** Caminho equivalente da página atual em outro idioma. */
export function alternatePath(pathname: string, target: Locale): string {
  const enPrefix = localePrefix.en
  const isEnglish = pathname === enPrefix || pathname.startsWith(`${enPrefix}/`)
  const source: Locale = isEnglish ? 'en' : 'pt'
  const rest = (isEnglish ? pathname.slice(enPrefix.length) : pathname).replace(/(.)\/$/, '$1')

  const projectMatch = rest.match(new RegExp(`^/${projectsSegment[source]}/([^/]+)$`))
  if (projectMatch) return projectPath(target, projectMatch[1])
  if (rest === '' || rest === '/') return homePath(target)
  const page = pages.find((candidate) => rest === `/${pageSegments[source][candidate]}`)
  if (page) return pagePath(target, page)
  return `${localePrefix[target]}${rest}`
}
