import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Project } from '../content/schema'
import { findProject, getContent } from '../i18n/content'
import { renderRoute } from '../test/renderRoute'

// O conteúdo real pode ou não ter processo; o mock deixa os dois casos sob controle do teste.
vi.mock('../i18n/content', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../i18n/content')>()
  return { ...actual, findProject: vi.fn(actual.findProject) }
})

const { items } = getContent('pt').projects
const region = () => screen.getByRole('region', { name: getContent('pt').home.projects.title })
const preview = () => region().querySelector<HTMLElement>('.project-preview')!

describe('lista de projetos', () => {
  it('tem um link por projeto, com o título dele', () => {
    renderRoute('/projetos')
    const links = within(region()).getAllByRole('link')
    expect(links).toHaveLength(items.length)
    for (const project of items) {
      expect(within(region()).getByRole('link', { name: project.title })).toHaveAttribute(
        'href',
        `/projetos/${project.slug}`,
      )
    }
  })

  it('começa com o primeiro projeto na prévia, escondida de leitores de tela e sem links', () => {
    renderRoute('/projetos')
    expect(preview()).toHaveAttribute('aria-hidden', 'true')
    expect(preview()).toHaveTextContent(items[0].summary)
    expect(preview().querySelector('a')).toBeNull()
  })

  it('troca a prévia ao focar outro projeto', () => {
    renderRoute('/projetos')
    const link = within(region()).getByRole('link', { name: items[2].title })
    fireEvent.focus(link)
    expect(preview()).toHaveTextContent(items[2].summary)
    expect(preview()).not.toHaveTextContent(items[0].summary)
    expect(link.closest('article')).toHaveAttribute('data-active', 'true')
  })

  it('troca a prévia ao passar o mouse', async () => {
    renderRoute('/projetos')
    await userEvent.hover(within(region()).getByRole('link', { name: items[1].title }))
    expect(preview()).toHaveTextContent(items[1].summary)
  })
})

describe('processo do projeto', () => {
  const base = items[0]
  const mockProject = (process: Project['process']) =>
    vi.mocked(findProject).mockReturnValue({ ...base, process })

  beforeEach(() => {
    vi.mocked(findProject).mockReset()
  })

  it('mostra etapas, período, parágrafos, tecnologias e aprendizado quando existe', () => {
    mockProject([
      {
        title: 'Etapa de teste',
        period: 'Mês de teste',
        description: 'Primeiro parágrafo.\n\nSegundo parágrafo.',
        technologies: ['Tecnologia de teste'],
        learned: 'Aprendizado de teste.',
      },
      { title: 'Outra etapa', description: 'Só o obrigatório.' },
    ])
    renderRoute(`/projetos/${base.slug}`)

    const process = screen.getByRole('region', { name: 'Processo e evolução' })
    expect(within(process).getAllByRole('heading', { level: 3 })).toHaveLength(2)
    for (const text of [
      'Mês de teste',
      'Primeiro parágrafo.',
      'Segundo parágrafo.',
      'Tecnologia de teste',
      'Aprendizado de teste.',
    ]) {
      expect(within(process).getByText(text)).toBeInTheDocument()
    }
  })

  it('omite a seção quando não há processo', () => {
    mockProject(undefined)
    renderRoute(`/projetos/${base.slug}`)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(base.title)
    expect(screen.queryByRole('region', { name: 'Processo e evolução' })).not.toBeInTheDocument()
  })
})
