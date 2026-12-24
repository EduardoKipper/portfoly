// @vitest-environment node
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs'
import { beforeAll, describe, expect, it } from 'vitest'
import { getContent } from '../i18n/content'
import { htmlLang, locales, type Locale } from '../i18n/locales'
import { buildResume } from './buildResume'
import { phoneFromWhatsapp, projectText, readableUrl, sentences } from './resumeText'

const normalize = (text: string) => text.replace(/\s+/g, ' ').trim()

type TagNode = { role?: string; children?: TagNode[] }

const tagsOf = ({ role, children = [] }: TagNode): string[] => [
  ...(role ? [role] : []),
  ...children.flatMap(tagsOf),
]

/** Lê o PDF como um leitor de currículo: texto na ordem do arquivo, sem olhar a posição. */
async function readResume(locale: Locale) {
  const bytes = await buildResume(locale, { siteUrl: 'https://exemplo.dev' })
  const size = bytes.length
  const pdf = await getDocument({ data: bytes }).promise
  const lines: string[] = []
  const links: string[] = []
  const tags = new Set<string>()
  for (let number = 1; number <= pdf.numPages; number += 1) {
    const page = await pdf.getPage(number)
    const { items } = await page.getTextContent()
    const text = items.map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : '') : ''))
    lines.push(...text.join('').split('\n').map(normalize))
    for (const tag of tagsOf((await page.getStructTree()) as TagNode)) tags.add(tag)
    const annotations = await page.getAnnotations()
    links.push(...annotations.map(({ unsafeUrl, url }) => unsafeUrl ?? url))
  }
  return {
    size,
    lines,
    links,
    text: normalize(lines.join(' ')),
    pages: pdf.numPages,
    tags: [...tags],
    info: (await pdf.getMetadata()).info as Record<string, string>,
  }
}

describe.each(locales)('currículo em PDF (%s)', (locale) => {
  const { site, home, projects } = getContent(locale)
  let resume: Awaited<ReturnType<typeof readResume>>

  beforeAll(async () => {
    resume = await readResume(locale)
  }, 60_000)

  it('traz as seções na ordem de leitura', () => {
    const { sections } = site.resume
    const titles = [
      sections.summary,
      sections.objective,
      sections.results,
      sections.experience,
      sections.projects,
      sections.skills,
      sections.education,
      sections.courses,
      sections.languages,
    ]
    expect(resume.lines.filter((line) => titles.includes(line))).toEqual(titles)
  })

  it('começa com nome, cargo e contatos por extenso', () => {
    expect(resume.lines.slice(0, 2)).toEqual([site.brand.name, home.hero.role])
    const { email, whatsapp, links, location } = home.contact
    const header = resume.text.slice(0, resume.text.indexOf(site.resume.sections.summary))
    expect(header).toContain(email)
    expect(header).toContain(phoneFromWhatsapp(whatsapp.url))
    expect(header).toContain(location)
    expect(header).toContain('exemplo.dev')
    for (const { url } of links) expect(header).toContain(readableUrl(url))
    expect(resume.links).toEqual(
      expect.arrayContaining([`mailto:${email}`, ...links.map(({ url }) => url)]),
    )
  })

  it('traz inteiros os textos do site, sem caracteres trocados', () => {
    const { about, contact, highlights, experience, skills, education } = home
    const expected = [
      about.bio,
      contact.targetRoles ?? '',
      contact.workModes,
      ...highlights.items.map((item) => `${item.value} – ${item.label} (${item.context})`),
      ...experience.items.flatMap((item) => [
        item.role,
        item.company,
        item.period,
        item.summary,
        ...item.highlights,
        ...item.tools,
      ]),
      ...projects.items.flatMap((project) => [
        `${project.title} | ${project.category}`,
        projectText(project),
        project.technologies.join(', '),
      ]),
      ...skills.groups.flatMap((group) => [group.title, group.items.join(', ')]),
      ...education.degrees.flatMap((item) => [item.degree, item.institution, item.period]),
      ...education.courses.map((course) => `${course.title} – ${course.provider}`),
      ...about.languages,
    ].map(normalize)
    expect(expected.filter((text) => !resume.text.includes(text))).toEqual([])
    // Ligaduras e o caractere de substituição indicam fonte ou mapa de letras com problema.
    expect(resume.text).not.toMatch(/[\uFB00-\uFB06\uFFFD]/)
  })

  it('escreve cada marcador na mesma linha do seu texto', () => {
    const { highlights } = home.experience.items[0]
    for (const highlight of highlights) expect(resume.lines).toContain(`• ${highlight}`)
  })

  it('cabe em duas páginas e em 200 kB', () => {
    expect(resume.pages).toBeLessThanOrEqual(2)
    expect(resume.size).toBeLessThan(200_000)
  })

  it('declara idioma, título, autor, palavras-chave e marcação', () => {
    expect(resume.info).toMatchObject({
      Language: htmlLang[locale],
      Title: `${site.brand.name} - ${home.hero.role}`,
      Author: site.brand.name,
    })
    for (const skill of home.skills.groups.flatMap((group) => group.items)) {
      expect(resume.info.Keywords.split(', ')).toContain(skill)
    }
    expect(resume.tags).toEqual(
      expect.arrayContaining(['Document', 'H1', 'H2', 'H3', 'P', 'L', 'LI', 'Link']),
    )
  })
})

describe('textos do currículo', () => {
  it('omite o resultado quando ele só repete a solução', () => {
    const [project] = getContent('pt').projects.items
    const solution = 'Plataforma com arquivos e comunicação na web.'
    expect(projectText({ ...project, solution, result: 'Arquivos e comunicação na web.' })).toBe(
      solution,
    )
    expect(projectText({ ...project, solution, result: 'Economia de 16 horas.' })).toBe(
      `${solution} Economia de 16 horas.`,
    )
  })
})

describe('contato e frases do currículo', () => {
  it('lê o telefone do link do WhatsApp e não inventa um quando não há número', () => {
    expect(phoneFromWhatsapp('https://wa.me/5548996994413?text=oi')).toBe('+55 48 99699-4413')
    expect(phoneFromWhatsapp('https://api.whatsapp.com/send?phone=5548996994413')).toBe(
      '+55 48 99699-4413',
    )
    expect(phoneFromWhatsapp('https://wa.me/message/AB12CD3')).toBe('')
  })

  it('ignora campos opcionais em branco ao juntar frases', () => {
    expect(sentences('', 'Remoto')).toBe('Remoto.')
    expect(sentences(undefined, 'Vagas pleno.', 'Remoto')).toBe('Vagas pleno. Remoto.')
  })
})
