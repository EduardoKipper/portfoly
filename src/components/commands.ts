import type { HomeContent } from '../content/schema'
import type { LocaleContent } from '../i18n/content'
import { alternatePath, anchorTarget, projectPath, type Locale } from '../i18n/locales'
import { resumeUrl } from '../lib/resumeUrl'

type Anchor = HomeContent['hero']['primaryAction']['anchor']

export type CommandAction =
  | { type: 'navigate'; to: { pathname: string; hash?: string } }
  | { type: 'open'; href: string; download?: boolean }

/** Tipo do destino, usado para escolher o ícone. */
export type CommandKind = 'section' | 'project' | 'language' | 'email' | 'link' | 'resume'

export interface Command {
  id: string
  kind: CommandKind
  label: string
  group: string
  /** Destino mostrado à direita, como um caminho de terminal. Também entra na busca. */
  hint: string
  keywords?: string
  action: CommandAction
}

const otherLocale: Record<Locale, Locale> = { pt: 'en', en: 'pt' }

/** Títulos das seções, usados quando a seção não está no menu. */
function sectionTitles(home: HomeContent): Partial<Record<Anchor, string>> {
  return {
    projetos: home.projects.title,
    sobre: home.about.title,
    experiencia: home.experience.title,
    competencias: home.skills.title,
    formacao: home.education.title,
    alem: home.beyond.title,
    contato: home.contact.title,
  }
}

const sectionOrder: Anchor[] = [
  'projetos',
  'sobre',
  'experiencia',
  'competencias',
  'formacao',
  'alem',
  'contato',
]

function hostOf(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** Monta os comandos da busca rápida a partir do conteúdo do idioma atual. */
export function buildCommands(locale: Locale, content: LocaleContent, pathname: string): Command[] {
  const { site, home, projects } = content
  const { palette } = site
  const navLabels = new Map(site.navigation.items.map((item) => [item.anchor, item.label]))
  const titles = sectionTitles(home)

  const sections: Command[] = sectionOrder.map((anchor) => {
    const to = anchorTarget(locale, anchor)
    return {
      id: `secao-${anchor}`,
      kind: 'section',
      label: navLabels.get(anchor) ?? (titles[anchor] ?? anchor).replace(/[.?]$/, ''),
      group: palette.sectionsGroup,
      hint: `${to.pathname}${to.hash ?? ''}`,
      keywords: titles[anchor],
      action: { type: 'navigate', to },
    }
  })

  const projectCommands: Command[] = projects.items.map((project) => {
    const path = projectPath(locale, project.slug)
    return {
      id: `projeto-${project.slug}`,
      kind: 'project',
      label: project.title,
      group: palette.projectsGroup,
      hint: path,
      keywords: [project.category, ...project.technologies].join(' '),
      action: { type: 'navigate', to: { pathname: path } },
    }
  })

  const target = otherLocale[locale]
  const alternate = alternatePath(pathname, target)
  const actions: Command[] = [
    {
      id: 'curriculo',
      kind: 'resume',
      label: site.resume.label,
      group: palette.actionsGroup,
      hint: site.resume.fileName,
      keywords: 'pdf cv curriculo resume',
      action: { type: 'open', href: resumeUrl(site), download: true },
    },
    {
      id: 'idioma',
      kind: 'language',
      label: palette.switchLanguage,
      group: palette.actionsGroup,
      hint: alternate,
      keywords: `${locale} ${target} english português`,
      action: { type: 'navigate', to: { pathname: alternate } },
    },
    {
      id: 'whatsapp',
      kind: 'link',
      label: home.contact.whatsapp.label,
      group: palette.actionsGroup,
      hint: hostOf(home.contact.whatsapp.url),
      keywords: 'whatsapp zap conversar contato chat',
      action: { type: 'open', href: home.contact.whatsapp.url },
    },
    {
      id: 'email',
      kind: 'email',
      label: home.contact.emailLabel,
      group: palette.actionsGroup,
      hint: home.contact.email,
      keywords: 'email e-mail mailto',
      action: { type: 'open', href: `mailto:${home.contact.email}` },
    },
    ...home.contact.links.map<Command>((link) => ({
      id: `link-${link.label}`,
      kind: 'link',
      label: link.label,
      group: palette.actionsGroup,
      hint: hostOf(link.url),
      action: { type: 'open', href: link.url },
    })),
  ]

  return [...sections, ...projectCommands, ...actions]
}

const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

/** Filtra por rótulo, grupo, palavras-chave e destino, sem diferenciar acentos. */
export function filterCommands(commands: Command[], query: string): Command[] {
  const normalizedQuery = normalize(query)
  if (!normalizedQuery) return commands
  return commands.filter((command) =>
    normalize([command.label, command.group, command.hint, command.keywords].join(' ')).includes(
      normalizedQuery,
    ),
  )
}
