import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { getContent } from '../i18n/content'
import { projectPath } from '../i18n/locales'
import { renderRoute } from '../test/renderRoute'
import { Skills } from './Skills'

const { home, projects } = getContent('pt')
const { skills } = home

/** Só a seção: a página inteira deixa as buscas por papel lentas e só interessa ao axe. */
function renderSkills() {
  render(<Skills />, { wrapper: MemoryRouter })
}

function group(title: string) {
  return screen.getByRole('listbox', { name: title })
}

function option(groupTitle: string, name: string) {
  return within(group(groupTitle)).getByRole('option', { name })
}

function detail() {
  return document.querySelector<HTMLElement>('#competencias [aria-live="polite"]')!
}

/** Projetos que declaram exatamente esta tecnologia, na ordem do conteúdo. */
function pathsUsing(technology: string) {
  return projects.items
    .filter((project) => project.technologies.includes(technology))
    .map((project) => projectPath('pt', project.slug))
}

function detailPaths() {
  return within(detail())
    .queryAllByRole('link')
    .map((link) => link.getAttribute('href'))
}

/*
 * Os itens dos testes saem do conteúdo, e não de nomes fixos: trocar habilidades ou categorias no
 * painel é uma edição válida e não pode quebrar nada aqui.
 */
const slots = skills.groups.flatMap(({ title, items }) => items.map((name) => ({ title, name })))
const used = slots.filter(({ name }) => pathsUsing(name).length > 0)
const unused = slots.find(({ name }) => pathsUsing(name).length === 0)
const largest = skills.groups.reduce((a, b) => (b.items.length > a.items.length ? b : a))

describe('inventário de habilidades', { timeout: 20_000 }, () => {
  it('mostra uma lista por categoria, com todos os itens', () => {
    renderSkills()
    for (const { title, items } of skills.groups) {
      const names = within(group(title)).getAllByRole('option')
      expect(names.map((item) => item.textContent)).toEqual(items)
      for (const item of names) expect(item.querySelector('svg')).toBeInTheDocument()
    }
  })

  it('nasce com o primeiro item que tem projetos', () => {
    renderSkills()
    const [first] = used
    expect(option(first.title, first.name)).toHaveAttribute('aria-selected', 'true')
    expect(within(detail()).getByText(first.name)).toBeInTheDocument()
    expect(detailPaths()).toEqual(pathsUsing(first.name))
    expect(screen.getByText(skills.hint)).toBeInTheDocument()
  })

  it('o clique mostra só os projetos do item, sem confundir React com React Native', async () => {
    renderSkills()
    for (const { title, name } of used.toReversed()) {
      await userEvent.click(option(title, name))
      expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(1)
      expect(option(title, name)).toHaveAttribute('aria-selected', 'true')
      expect(detailPaths()).toEqual(pathsUsing(name))
    }
  })

  it.skipIf(!unused)('esconde "Usado em" quando nenhum projeto declara o item', async () => {
    renderSkills()
    await userEvent.click(option(unused!.title, unused!.name))
    expect(within(detail()).getByText(unused!.name)).toBeInTheDocument()
    expect(within(detail()).queryByText(skills.usedIn)).not.toBeInTheDocument()
    expect(detailPaths()).toEqual([])
  })

  it('as setas, Home e End movem o foco e já selecionam', async () => {
    renderSkills()
    const [first, second, third] = largest.items
    const last = largest.items.at(-1)!
    await userEvent.click(option(largest.title, first))
    const steps = [
      ['{ArrowRight}', second],
      ['{ArrowDown}', third],
      ['{ArrowUp}', second],
      ['{ArrowLeft}', first],
      ['{ArrowLeft}', first],
      ['{End}', last],
      ['{ArrowRight}', last],
      ['{Home}', first],
    ]
    for (const [key, name] of steps) {
      await userEvent.keyboard(key)
      expect(option(largest.title, name)).toHaveFocus()
      expect(option(largest.title, name)).toHaveAttribute('aria-selected', 'true')
      expect(within(detail()).getByText(name)).toBeInTheDocument()
    }
  })

  it('Tab passa pelas categorias sem trocar a escolha; Enter e Espaço escolhem', async () => {
    renderSkills()
    const [first, second, third] = skills.groups.map(({ title, items }) => ({
      title,
      name: items[0],
    }))
    await userEvent.click(option(first.title, first.name))
    await userEvent.tab()
    expect(option(second.title, second.name)).toHaveFocus()
    expect(option(first.title, first.name)).toHaveAttribute('aria-selected', 'true')

    await userEvent.keyboard('{Enter}')
    expect(option(second.title, second.name)).toHaveAttribute('aria-selected', 'true')
    await userEvent.tab()
    await userEvent.keyboard(' ')
    expect(option(third.title, third.name)).toHaveAttribute('aria-selected', 'true')
  })

  it('não tem violações do axe em /sobre, com e sem projetos no painel', async () => {
    const { container } = renderRoute('/sobre')
    // O jsdom não calcula estilos; o contraste é verificado em src/styles/contrast.test.ts.
    const options: axe.RunOptions = { rules: { 'color-contrast': { enabled: false } } }
    expect((await axe.run(container, options)).violations).toEqual([])
    const other = unused ?? used.at(-1)!
    await userEvent.click(option(other.title, other.name))
    expect((await axe.run(container, options)).violations).toEqual([])
  }, 60_000)
})
