import { describe, expect, it } from 'vitest'
import { getContent } from '../i18n/content'
import { getRouteHead, sitePaths } from './routeHead'

describe('metadados por rota', () => {
  it('usa título e descrição do idioma da página principal', () => {
    expect(getRouteHead('/').title).toBe('Eduardo Kipper — Desenvolvedor Full Stack')
    expect(getRouteHead('/en/').title).toBe('Eduardo Kipper — Full Stack Developer')
    expect(getRouteHead('/en').alternates).toEqual({ pt: '/', en: '/en' })
  })

  it('usa o projeto no título e no resumo', () => {
    const head = getRouteHead('/en/projects/automacao-caixa')
    expect(head.title).toBe('Cash process automation — Eduardo Kipper')
    expect(head.description).toBe('Standardization and automation of the cash process.')
    expect(head.alternates.pt).toBe('/projetos/automacao-caixa')
  })

  it('dá título e alternativa de idioma a cada página', () => {
    const head = getRouteHead('/sobre')
    expect(head.title).toBe('Sobre — Eduardo Kipper')
    expect(head.alternates).toEqual({ pt: '/sobre', en: '/en/about' })
    expect(getRouteHead('/en/projects').title).toBe('Projects — Eduardo Kipper')
  })

  it('marca páginas inexistentes', () => {
    expect(getRouteHead('/projetos/nao-existe').found).toBe(false)
    expect(getRouteHead('/en/x').title).toBe("I couldn't find this page.")
  })

  it('lista todas as páginas para pré-renderizar', () => {
    const paths = sitePaths()
    // Cinco páginas e um detalhe por projeto, nos dois idiomas.
    expect(paths).toHaveLength(2 * (5 + getContent('pt').projects.items.length))
    expect(paths).toContain('/en/projects/formulario-notas-fiscais')
    expect(paths.every((path) => getRouteHead(path).found)).toBe(true)
  })
})
