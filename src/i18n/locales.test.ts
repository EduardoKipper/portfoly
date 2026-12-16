import { describe, expect, it } from 'vitest'
import { alternatePath, anchorTarget, homePath, pagePath, projectPath } from './locales'

describe('locales', () => {
  it('monta caminhos por idioma', () => {
    expect(homePath('pt')).toBe('/')
    expect(homePath('en')).toBe('/en')
    expect(projectPath('pt', 'a')).toBe('/projetos/a')
    expect(projectPath('en', 'a')).toBe('/en/projects/a')
  })

  it('monta o caminho das páginas e das seções dentro delas', () => {
    expect(pagePath('pt', 'experiencia')).toBe('/experiencia')
    expect(pagePath('en', 'contato')).toBe('/en/contact')
    expect(anchorTarget('pt', 'inicio')).toEqual({ pathname: '/', hash: undefined })
    expect(anchorTarget('en', 'competencias')).toEqual({
      pathname: '/en/about',
      hash: '#competencias',
    })
  })

  it('troca o idioma mantendo a página', () => {
    expect(alternatePath('/', 'en')).toBe('/en')
    expect(alternatePath('/en', 'pt')).toBe('/')
    expect(alternatePath('/en/', 'pt')).toBe('/')
    expect(alternatePath('/projetos/a', 'en')).toBe('/en/projects/a')
    expect(alternatePath('/en/projects/a', 'pt')).toBe('/projetos/a')
    expect(alternatePath('/sobre', 'en')).toBe('/en/about')
    expect(alternatePath('/en/projects/', 'pt')).toBe('/projetos')
    expect(alternatePath('/qualquer', 'en')).toBe('/en/qualquer')
    expect(alternatePath('/en/qualquer', 'pt')).toBe('/qualquer')
  })
})
