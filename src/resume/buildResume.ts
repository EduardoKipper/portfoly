/// <reference types="node" />
import { createRequire } from 'node:module'
import PDFDocument from 'pdfkit'
import { format, getContent } from '../i18n/content'
import { homePath, htmlLang, type Locale } from '../i18n/locales'
import { phoneFromWhatsapp, projectText, readableUrl, sentences } from './resumeText'
import { wrapRuns, type Run } from './textLayout'

/*
 * Currículo em PDF gerado com os textos do site. Só roda no Node (build e servidor de
 * desenvolvimento); nunca importe este arquivo em código que vai para o navegador.
 *
 * Feito para leitores automáticos (ATS): uma coluna, ordem de desenho igual à de leitura,
 * texto real sem ligaduras e PDF marcado. Regras completas em docs/curriculo.md.
 */

const require = createRequire(import.meta.url)
const fontFile = (weight: number) =>
  require.resolve(`@fontsource/mona-sans/files/mona-sans-latin-${weight}-normal.woff`)

const fonts = { regular: 400, semibold: 600, bold: 700, black: 800 }

const colors = {
  ink: '#0B0B0D',
  body: '#2B2B31',
  muted: '#5B5B64',
  hairline: '#D9D9DE',
  signal: '#FF6B1A',
  signalLight: '#FF8A47',
  signalDark: '#B54200',
  white: '#FFFFFF',
}

/** A4 em pontos. */
const sheet = { width: 595.28, height: 841.89, marginX: 50, top: 50, bottom: 44 }
const contentWidth = sheet.width - sheet.marginX * 2
const maxPages = 2

const bodySize = 9.6
const bulletIndent = 12

// Ligaduras juntam letras em um glifo só, que alguns leitores extraem errado ("fi" vira "ﬁ").
const features = { liga: false, clig: false, dlig: false, calt: false }
const textOptions = {
  lineBreak: false,
  baseline: 'alphabetic',
  features: features as unknown as PDFKit.Mixins.OpenTypeFeatures[],
} satisfies PDFKit.Mixins.TextOptions

type Element = PDFKit.PDFStructureElement
type Tag = 'H1' | 'H2' | 'H3' | 'P'

/** Parte indivisível da página, medida antes de ser desenhada. */
interface Block {
  height: number
  gap: number
  /** Não pode ficar sozinha no fim da página: acompanha o próximo bloco. */
  keepWithNext: boolean
  draw: (y: number) => void
}

interface TextStyle {
  size?: number
  leading?: number
  gap?: number
  keepWithNext?: boolean
}

export async function buildResume(
  locale: Locale,
  options: { siteUrl?: string } = {},
): Promise<Uint8Array> {
  const siteUrl = (options.siteUrl ?? 'https://edukipper.dev').replace(/\/$/, '')
  const { site, home, projects } = getContent(locale)
  const { sections } = site.resume
  const { contact, hero, about, experience, skills, education } = home

  const doc = new PDFDocument({
    size: 'A4',
    margin: 0,
    pdfVersion: '1.7',
    lang: htmlLang[locale],
    tagged: true,
    displayTitle: true,
    font: fontFile(fonts.regular),
    info: {
      Title: `${site.brand.name} - ${hero.role}`,
      Author: site.brand.name,
      Subject: hero.summary,
      Keywords: [...new Set(skills.groups.flatMap((group) => group.items))].join(', '),
    },
  })
  for (const [name, weight] of Object.entries(fonts)) doc.registerFont(name, fontFile(weight))

  const chunks: Uint8Array[] = []
  doc.on('data', (chunk: Uint8Array) => chunks.push(chunk))
  const finished = new Promise<void>((resolve, reject) => {
    doc.on('end', resolve)
    doc.on('error', reject)
  })

  const root = doc.struct('Document')
  doc.addStructure(root)

  const regular = (text: string, color = colors.body): Run => ({ text, font: 'regular', color })
  const semibold = (text: string, color = colors.ink): Run => ({ text, font: 'semibold', color })
  const bold = (text: string, color = colors.ink): Run => ({ text, font: 'bold', color })

  /** Desenho sem informação: fica fora da leitura do documento. */
  function decoration(draw: () => void) {
    doc.markContent('Artifact', { type: 'Layout' })
    draw()
    doc.endMarkedContent()
  }

  // Medir é a parte lenta, e as mesmas palavras voltam a cada tentativa de espaçamento.
  const widths = new Map<string, number>()
  function measure(text: string, font: string, size: number): number {
    const key = `${font}|${text}`
    let width = widths.get(key)
    if (width === undefined) {
      width = doc.font(font).fontSize(1000).widthOfString(text, textOptions)
      widths.set(key, width)
    }
    return (width * size) / 1000
  }

  function wrap(runs: Run[], size: number, width: number) {
    return wrapRuns(runs, width, (text, font) => measure(text, font, size))
  }

  /** Escreve as linhas dentro de um elemento marcado; `y` é o topo da primeira linha. */
  function write(
    element: Element,
    lines: Run[][],
    x: number,
    y: number,
    size: number,
    step: number,
  ) {
    lines.forEach((line, index) => {
      const baseline = y + step * index + step / 2 + size * 0.35
      let left = x
      for (const run of line) {
        const at = left
        const draw = () => {
          doc.font(run.font).fontSize(size).fillColor(run.color)
          doc.text(run.text, at, baseline, { ...textOptions, link: run.link })
        }
        element.add(run.link ? doc.struct('Link', {}, draw) : draw)
        left += measure(run.text, run.font, size)
      }
    })
  }

  function addText(tag: Tag, runs: Run[], y: number, size: number, step: number): number {
    const lines = wrap(runs, size, contentWidth)
    const element = doc.struct(tag)
    root.add(element)
    write(element, lines, sheet.marginX, y, size, step)
    element.end()
    return y + lines.length * step
  }

  let blocks: Block[] = []
  let density = 1

  function text(tag: Tag, runs: Run[], style: TextStyle = {}) {
    const { size = bodySize, leading = 1.42, gap = 0, keepWithNext = false } = style
    const step = size * leading * (1 + (density - 1) * 0.3)
    blocks.push({
      height: wrap(runs, size, contentWidth).length * step,
      gap: gap * density,
      keepWithNext,
      draw: (y) => void addText(tag, runs, y, size, step),
    })
  }

  function section(title: string) {
    const size = 13
    const step = size * 1.3
    const headingTop = 8
    blocks.push({
      height: headingTop + step + 3 * density,
      gap: 14 * density,
      keepWithNext: true,
      draw: (y) => {
        decoration(() => {
          doc.rect(sheet.marginX, y, contentWidth, 0.6).fill(colors.hairline)
          doc.rect(sheet.marginX, y - 1, 24, 2.6).fill(colors.signal)
        })
        addText('H2', [bold(title)], y + headingTop, size, step)
      },
    })
  }

  function list(items: Run[][], { gap = 0 }: { gap?: number } = {}) {
    const step = bodySize * 1.42 * (1 + (density - 1) * 0.3)
    let parent: Element | undefined
    items.forEach((runs, index) => {
      const lines = wrap(runs, bodySize, contentWidth - bulletIndent)
      blocks.push({
        height: lines.length * step,
        gap: (index === 0 ? gap : 1.6) * density,
        // Nem o primeiro nem o último item ficam separados do resto da lista.
        keepWithNext: items.length > 1 && (index === 0 || index === items.length - 2),
        draw: (y) => {
          if (!parent) {
            parent = doc.struct('L')
            root.add(parent)
          }
          const item = doc.struct('LI')
          const label = doc.struct('Lbl')
          const body = doc.struct('LBody')
          parent.add(item)
          item.add(label)
          write(label, [[bold('• ', colors.signalDark)]], sheet.marginX, y, bodySize, step)
          item.add(body)
          write(body, lines, sheet.marginX + bulletIndent, y, bodySize, step)
          item.end()
        },
      })
    })
  }

  /* Cabeçalho: faixa em preto piano de borda a borda, com o canto chanfrado do site. */
  const homeUrl = `${siteUrl}${homePath(locale).replace(/\/$/, '')}`
  const link = (label: string, url: string): Run[] => [
    ...(label ? [regular(`${label}: `, colors.white)] : []),
    { ...regular(readableUrl(url), colors.white), link: url },
  ]
  const separator = regular('  |  ', colors.white)
  const phone = phoneFromWhatsapp(contact.whatsapp.url)
  const contactLines: Run[][] = [
    [
      { ...regular(contact.email, colors.white), link: `mailto:${contact.email}` },
      separator,
      ...(phone
        ? [
            { ...regular(phone, colors.white), link: `tel:${phone.replace(/[^+\d]/g, '')}` },
            separator,
          ]
        : []),
      regular(contact.location, colors.white),
    ],
    [
      ...contact.links.flatMap(({ label, url }) => [...link(label, url), separator]),
      ...link(site.resume.portfolioLabel, homeUrl),
    ],
  ]

  const headerTop = 34
  const contactSize = 9.2
  const contactStep = 15
  const contactRows = contactLines.reduce(
    (sum, runs) => sum + wrap(runs, contactSize, contentWidth).length,
    0,
  )
  const headerHeight = headerTop + 40 + 21 + 11 + contactRows * contactStep + 24
  const notch = 34
  decoration(() => {
    doc
      .polygon(
        [0, 0],
        [sheet.width, 0],
        [sheet.width, headerHeight - notch],
        [sheet.width - notch, headerHeight],
        [0, headerHeight],
      )
      .fill(colors.ink)
  })
  let y = addText(
    'H1',
    [{ ...bold(site.brand.name, colors.white), font: 'black' }],
    headerTop,
    34,
    40,
  )
  y = addText('P', [semibold(hero.role, colors.signalLight)], y, 14, 21) + 11
  for (const runs of contactLines) y = addText('P', runs, y, contactSize, contactStep)

  function composeBody() {
    blocks = []
    section(sections.summary)
    text('P', [regular(about.bio)])

    section(sections.objective)
    text('P', [regular(sentences(contact.targetRoles, contact.workModes))])

    section(sections.results)
    list(
      home.highlights.items.map(({ value, label, context }) => [
        bold(value, colors.signalDark),
        regular(` – ${label} (${context})`),
      ]),
    )

    section(sections.experience)
    experience.items.forEach((item, index) => {
      text('H3', [bold(item.role)], { size: 11, gap: index ? 9 : 0, keepWithNext: true })
      text('P', [semibold(item.company), regular(` | ${item.period}`, colors.muted)], {
        keepWithNext: true,
      })
      text('P', [regular(item.summary)], { gap: 3, keepWithNext: true })
      list(
        item.highlights.map((highlight) => [regular(highlight)]),
        { gap: 3 },
      )
      if (item.tools.length > 0) {
        text('P', [semibold(`${item.toolsTitle}: `), regular(item.tools.join(', '))], { gap: 3 })
      }
    })

    section(sections.projects)
    projects.items.forEach((project, index) => {
      text('H3', [bold(project.title), regular(` | ${project.category}`, colors.muted)], {
        size: 10.4,
        gap: index ? 8 : 0,
        keepWithNext: true,
      })
      text('P', [regular(projectText(project))], { gap: 1, keepWithNext: true })
      text('P', [
        semibold(`${site.project.technologiesTitle}: `),
        regular(project.technologies.join(', ')),
      ])
    })

    section(sections.skills)
    for (const group of skills.groups) {
      text('P', [semibold(`${group.title}: `), regular(group.items.join(', '))], { gap: 2 })
    }

    section(sections.education)
    for (const degree of education.degrees) {
      text('H3', [bold(degree.degree)], { size: 10.4, keepWithNext: true })
      text('P', [regular(`${degree.institution} | ${degree.period}`)])
    }

    section(sections.courses)
    list(
      education.courses.map(({ title, provider, hours, year }) => [
        regular(`${title} – ${provider}, ${format(education.hoursLabel, { hours })}, ${year}`),
      ]),
    )

    section(sections.languages)
    text('P', [regular(about.languages.join(', '))])
  }

  /** Posição de cada bloco. Blocos encadeados mudam de página juntos. */
  function paginate(): { block: Block; page: number; y: number }[] {
    const placed: { block: Block; page: number; y: number }[] = []
    let page = 1
    let top = headerHeight
    for (let start = 0; start < blocks.length;) {
      let end = start
      while (blocks[end].keepWithNext && end < blocks.length - 1) end += 1
      const group = blocks.slice(start, end + 1)
      const needed = group.reduce((sum, block) => sum + block.gap + block.height, 0)
      const newPage = top + needed > sheet.height - sheet.bottom
      if (newPage) {
        page += 1
        top = sheet.top
      }
      group.forEach((block, index) => {
        if (!newPage || index > 0) top += block.gap
        placed.push({ block, page, y: top })
        top += block.height
      })
      start = end + 1
    }
    return placed
  }

  // O respiro se ajusta ao conteúdo: o maior que ainda couber no limite de páginas.
  let placed: ReturnType<typeof paginate> = []
  for (density = 1.3; density >= 0.8; density -= 0.02) {
    composeBody()
    placed = paginate()
    if (placed[placed.length - 1].page <= maxPages) break
  }

  let currentPage = 1
  for (const { block, page, y: top } of placed) {
    if (page > currentPage) doc.addPage()
    currentPage = page
    block.draw(top)
  }

  root.end()
  doc.end()
  await finished
  return new Uint8Array(Buffer.concat(chunks))
}
