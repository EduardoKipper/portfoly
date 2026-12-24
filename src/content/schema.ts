import { z } from 'zod'

/*
 * Formato do conteúdo do site. É a fonte de verdade para os tipos usados pelos componentes
 * e para a validação feita nos testes. O painel admin (public/admin/config.yml) espelha
 * estes campos; ao mudar um, mude o outro.
 */

const text = z.string().trim().min(1)
/**
 * Campo opcional de texto: em branco, o painel grava "". Números e objetos viram null, por isso
 * eles usam nullish().
 */
const orEmpty = <Schema extends z.ZodType>(schema: Schema) =>
  z.union([schema, z.literal('')]).optional()
const optionalText = orEmpty(text)
const anchor = z.enum([
  'inicio',
  'projetos',
  'sobre',
  'experiencia',
  'competencias',
  'formacao',
  'alem',
  'contato',
])
const url = z.url()
const optionalUrl = orEmpty(url)
const sitePath = z.string().regex(/^\/[^\s]*$/, 'caminho deve começar com /')

const image = z.object({
  src: text,
  alt: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
})

const action = z.object({ label: text, anchor })

export const siteSchema = z.object({
  meta: z.object({
    pageTitle: text,
    description: text,
    projectPageTitle: text.regex(/\{title\}/, 'precisa conter {title}'),
  }),
  brand: z.object({ name: text, monogram: text }),
  skipToContent: text,
  navigation: z.object({
    label: text,
    next: text,
    items: z.array(z.object({ label: text, anchor })).min(1),
  }),
  header: z.object({
    openMenu: text,
    closeMenu: text,
    englishVersion: text,
  }),
  palette: z.object({
    button: text,
    title: text,
    searchLabel: text,
    placeholder: text,
    noResults: text,
    instructions: text,
    sectionsGroup: text,
    projectsGroup: text,
    actionsGroup: text,
    switchLanguage: text,
  }),
  /* O PDF é gerado no build a partir do conteúdo (src/resume). `file` é opcional e o substitui. */
  resume: z.object({
    label: text,
    fileName: text.regex(/^[a-z0-9-]+\.pdf$/, 'nome em minúsculas terminado em .pdf'),
    portfolioLabel: text,
    sections: z.object({
      summary: text,
      objective: text,
      results: text,
      experience: text,
      projects: text,
      skills: text,
      education: text,
      courses: text,
      languages: text,
    }),
    file: orEmpty(sitePath),
  }),
  project: z.object({
    backToProjects: text,
    specTitle: text,
    areaTitle: text,
    contextTitle: text,
    roleTitle: text,
    solutionTitle: text,
    technologiesTitle: text,
    resultsTitle: text,
    processTitle: text,
    learnedTitle: text,
    teamSize: text.regex(/\{count\}/, 'precisa conter {count}'),
    linksTitle: text,
    repository: text,
    demo: text,
    nextProject: text,
  }),
  footer: z.object({ tagline: optionalText, backToTop: text, socialLabel: text }),
  notFound: z.object({ title: text, backHome: text }),
})

export const homeSchema = z.object({
  hero: z.object({
    role: text,
    headline: text,
    summary: text,
    location: text,
    stackLabel: text,
    stack: z.array(text).min(1),
    primaryAction: action,
    terminal: z.object({
      prompt: text,
      locationKey: text,
      stackKey: text,
    }),
    photo: image.nullish(),
  }),
  highlights: z.object({
    title: text,
    items: z.array(
      z.object({ value: text, label: text, context: text, projectSlug: optionalText }),
    ),
  }),
  projects: z.object({ title: text, intro: text, moreTitle: text }),
  about: z.object({
    title: text,
    fullName: text,
    bio: text,
    location: text,
    approachTitle: text,
    workingApproach: z.array(text).min(1),
    languagesTitle: text,
    languages: z.array(text).min(1),
    photo: image.nullish(),
  }),
  experience: z.object({
    title: text,
    items: z
      .array(
        z.object({
          company: text,
          role: text,
          period: text,
          summary: text,
          highlightsTitle: text,
          highlights: z.array(text).min(1),
          toolsTitle: text,
          tools: z.array(text),
        }),
      )
      .min(1),
  }),
  skills: z.object({
    title: text,
    usedIn: text,
    hint: text,
    groups: z.array(z.object({ title: text, items: z.array(text).min(1) })),
  }),
  education: z.object({
    title: text,
    degrees: z.array(z.object({ degree: text, institution: text, period: text })),
    coursesTitle: text,
    courses: z.array(
      z.object({
        title: text,
        provider: text,
        hours: z.number().positive(),
        year: z.number().int(),
        certificateUrl: optionalUrl,
      }),
    ),
    hoursLabel: text.regex(/\{hours\}/, 'precisa conter {hours}'),
    initialCourses: z.number().int().positive(),
    showAllCourses: text,
    showFewerCourses: text,
  }),
  /* Interesses pessoais. O tópico escolhe o desenho de cada bloco. */
  beyond: z.object({
    title: text,
    items: z
      .array(
        z.object({
          topic: z.enum(['music', 'games', 'logic', 'racing']),
          title: text,
          text: text,
        }),
      )
      .min(1),
    piano: z.object({ label: text, hint: text }),
  }),
  contact: z.object({
    title: text,
    text: text,
    emailLabel: text,
    email: z.email(),
    whatsapp: z.object({ label: text, url }),
    links: z.array(z.object({ label: text, url })),
    location: text,
    workModes: text,
    targetRoles: optionalText,
  }),
})

export const projectSchema = z.object({
  slug: text.regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug em minúsculas separado por hífens'),
  title: text,
  category: text,
  featured: z.boolean(),
  summary: text,
  context: optionalText,
  role: text,
  teamSize: z.number().int().positive().nullish(),
  solution: text,
  technologies: z.array(text).min(1),
  result: text,
  results: z.array(z.object({ value: text, label: text })),
  /* Passo a passo de como o projeto foi feito, na ordem em que aconteceu. */
  process: z
    .array(
      z.object({
        title: text,
        period: optionalText,
        /* Parágrafos separados por linha em branco. */
        description: text,
        technologies: z.array(text).optional(),
        learned: optionalText,
      }),
    )
    .optional(),
  cover: image.nullish(),
  repositoryUrl: optionalUrl,
  demoUrl: optionalUrl,
})

export const projectsSchema = z.object({
  items: z.array(projectSchema).min(1),
})

export type SiteContent = z.infer<typeof siteSchema>
export type HomeContent = z.infer<typeof homeSchema>
export type Project = z.infer<typeof projectSchema>
export type ProjectsContent = z.infer<typeof projectsSchema>
