// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const tokensCss = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8')
const paletteCss = readFileSync(
  new URL('../components/CommandPalette.css', import.meta.url),
  'utf8',
)

/** Conteúdo do primeiro bloco com o seletor informado. */
function block(css: string, selector: string): string {
  const start = css.indexOf(`\n${selector} {`)
  if (start < 0) throw new Error(`Bloco ${selector} não encontrado`)
  return css.slice(start, css.indexOf('\n}', start))
}

const root = block(tokensCss, ':root')

/** Cada cena com seus tokens; o que a cena não redefine vem de :root, como na cascata. */
const scenes = {
  clara: root,
  escura: block(tokensCss, '.scene-dark'),
  busca: block(`\n${paletteCss}`, '.palette'),
}

function token(name: string, scene: keyof typeof scenes = 'clara'): string {
  const pattern = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`)
  const match = scenes[scene].match(pattern) ?? root.match(pattern)
  if (!match) throw new Error(`Token --${name} não encontrado`)
  return match[1]
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

// Pares usados para texto na interface, em cada cena.
const textPairs: [foreground: string, background: string][] = [
  ['text', 'bg'],
  ['text-muted', 'bg'],
  ['accent', 'bg'],
  ['text', 'surface'],
  ['text-muted', 'surface'],
  ['accent', 'surface'],
  ['text', 'surface-raised'],
]

describe('contraste da paleta', () => {
  it.each(textPairs)('%s sobre %s atinge 4,5:1 nas duas cenas', (foreground, background) => {
    for (const scene of ['clara', 'escura'] as const) {
      const ratio = contrast(token(foreground, scene), token(background, scene))
      expect(ratio, `cena ${scene}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('mantém a busca rápida legível sobre o fundo preto', () => {
    for (const foreground of ['text', 'text-muted', 'accent']) {
      expect(contrast(token(foreground, 'busca'), token('bg', 'busca'))).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('usa texto preto sobre os preenchimentos laranja', () => {
    expect(contrast(token('ink'), token('orange'))).toBeGreaterThanOrEqual(4.5)
    expect(contrast(token('ink'), token('orange-hover'))).toBeGreaterThanOrEqual(4.5)
  })

  it('usa o acento no foco com pelo menos 3:1 sobre os fundos', () => {
    expect(tokensCss).toMatch(/--focus-color:\s*var\(--accent\)/)
    for (const scene of ['clara', 'escura'] as const) {
      for (const background of ['bg', 'surface']) {
        const ratio = contrast(token('accent', scene), token(background, scene))
        expect(ratio, `cena ${scene}`).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('reprova o laranja vivo como texto sobre branco: ali vale o laranja escuro', () => {
    expect(contrast(token('orange'), token('paper'))).toBeLessThan(4.5)
  })
})
