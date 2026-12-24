import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { getContent } from '../i18n/content'
import { renderRoute } from '../test/renderRoute'

const h1 = () => screen.getByRole('heading', { level: 1 })

describe('rotas', () => {
  it('abre a página principal em português na raiz', async () => {
    renderRoute('/')
    expect(h1()).toHaveTextContent('Eduardo Kipper')
    expect(h1()).toHaveTextContent('Desenvolvedor Full Stack')
    await waitFor(() => expect(document.documentElement.lang).toBe('pt-BR'))
  })

  it('abre a página principal em inglês em /en', async () => {
    renderRoute('/en')
    expect(h1()).toHaveTextContent('Full Stack Developer')
    await waitFor(() => expect(document.documentElement.lang).toBe('en'))
  })

  it('mostra o detalhe de um projeto em português', () => {
    renderRoute('/projetos/automacao-hotelbeds')
    expect(h1()).toHaveTextContent('Automação Hotelbeds')
    expect(screen.getByRole('link', { name: 'Voltar aos projetos' })).toHaveAttribute(
      'href',
      '/projetos',
    )
    expect(screen.getByText('16 h/semana')).toBeInTheDocument()
  })

  it('usa o caminho em inglês para o detalhe de projeto', () => {
    renderRoute('/en/projects/automacao-hotelbeds')
    expect(h1()).toHaveTextContent('Hotelbeds automation')
    expect(screen.getByRole('link', { name: 'Back to projects' })).toHaveAttribute(
      'href',
      '/en/projects',
    )
  })

  it('mostra a página não encontrada para projeto inexistente', () => {
    renderRoute('/projetos/nao-existe')
    expect(h1()).toHaveTextContent('Não encontrei esta página.')
  })

  it('mostra a página não encontrada no idioma da rota', () => {
    renderRoute('/en/qualquer-coisa')
    expect(h1()).toHaveTextContent("I couldn't find this page.")
    expect(screen.getByRole('link', { name: 'Back to portfolio' })).toHaveAttribute('href', '/en')
  })

  it('atualiza o título da aba ao navegar', async () => {
    renderRoute('/en/projects/automacao-caixa')
    await waitFor(() => expect(document.title).toBe('Cash process automation — Eduardo Kipper'))
  })

  it('oferece o link para pular ao conteúdo', () => {
    renderRoute('/')
    expect(screen.getByRole('link', { name: 'Pular para o conteúdo' })).toHaveAttribute(
      'href',
      '#conteudo',
    )
  })
})

describe('página principal', () => {
  it('abre só com a apresentação e os resultados, sem as demais seções', () => {
    renderRoute('/')
    expect(
      screen.getByRole('heading', { level: 2, name: 'Resultados em destaque' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Vamos conversar?' })).not.toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Soluções que fazem parte da operação.' }),
    ).not.toBeInTheDocument()
  })

  it('leva a cada página pelo menu', () => {
    renderRoute('/')
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })
    const hrefs = Object.fromEntries(
      ['Projetos', 'Sobre', 'Experiência', 'Contato'].map((name) => [
        name,
        within(nav).getByRole('link', { name }).getAttribute('href'),
      ]),
    )
    expect(hrefs).toEqual({
      Projetos: '/projetos',
      Sobre: '/sobre',
      Experiência: '/experiencia',
      Contato: '/contato',
    })
  })
})

describe('páginas', () => {
  it('lista todos os projetos com link para o detalhe', () => {
    const { items } = getContent('pt').projects
    renderRoute('/projetos')
    expect(h1()).toHaveTextContent('Soluções que fazem parte da operação.')
    const section = screen.getByRole('region', { name: 'Soluções que fazem parte da operação.' })
    const links = within(section).getAllByRole('link')
    expect(links).toHaveLength(items.length)
    expect(links[0]).toHaveAttribute('href', `/projetos/${items[0].slug}`)
  })

  it('reúne Sobre e Competências na página Sobre', () => {
    renderRoute('/sobre')
    expect(h1()).toHaveTextContent('Tecnologia com contexto de negócio.')
    expect(
      screen.getByRole('heading', { level: 2, name: 'Ferramentas e conhecimentos.' }),
    ).toBeInTheDocument()
  })

  it('reúne Experiência e Formação na página Experiência', () => {
    renderRoute('/experiencia')
    expect(h1()).toHaveTextContent('Experiência')
    expect(
      screen.getByRole('heading', { level: 2, name: 'Formação e desenvolvimento' }),
    ).toBeInTheDocument()
  })

  it('usa os caminhos em inglês nas páginas em inglês', () => {
    renderRoute('/en/about')
    expect(h1()).toHaveTextContent('Technology with business context.')
    const nav = screen.getByRole('navigation', { name: 'Main navigation' })
    expect(within(nav).getByRole('link', { name: 'Projects' })).toHaveAttribute(
      'href',
      '/en/projects',
    )
  })

  it('marca no menu a página aberta, inclusive o detalhe de um projeto', () => {
    renderRoute('/projetos/automacao-caixa')
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })
    expect(within(nav).getByRole('link', { name: 'Projetos' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(within(nav).getByRole('link', { name: 'Sobre' })).not.toHaveAttribute('aria-current')
  })

  it('troca de idioma pelo switch mantendo a página', async () => {
    const user = userEvent.setup()
    const { router } = renderRoute('/projetos/automacao-caixa')
    const toggle = screen.getByRole('switch', { name: 'Versão em inglês' })
    expect(toggle).toHaveAttribute('aria-checked', 'false')

    await user.click(toggle)
    expect(router.state.location.pathname).toBe('/en/projects/automacao-caixa')
    const englishToggle = screen.getByRole('switch', { name: 'English version' })
    expect(englishToggle).toHaveAttribute('aria-checked', 'true')

    englishToggle.focus()
    await user.keyboard(' ')
    expect(router.state.location.pathname).toBe('/projetos/automacao-caixa')
  })

  it('abre e fecha o menu móvel, inclusive com Escape', async () => {
    const user = userEvent.setup()
    renderRoute('/')
    const toggle = screen.getByRole('button', { name: 'Abrir menu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveAccessibleName('Fechar menu')

    await user.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
  })

  it('expande a lista de cursos', async () => {
    const user = userEvent.setup()
    renderRoute('/experiencia')
    expect(screen.queryByText('CSS: Flexbox e layouts responsivos')).not.toBeInTheDocument()

    const button = screen.getByRole('button', { name: 'Ver todos os cursos' })
    await user.click(button)

    expect(screen.getByText('CSS: Flexbox e layouts responsivos')).toBeInTheDocument()
    expect(button).toHaveAttribute('aria-expanded', 'true')
    expect(button).toHaveTextContent('Mostrar menos cursos')
  })

  it('oferece contato por e-mail', () => {
    renderRoute('/contato')
    expect(screen.getByRole('link', { name: 'Enviar e-mail' })).toHaveAttribute(
      'href',
      'mailto:eduardo.k.rubio@gmail.com',
    )
  })

  it.each([
    ['/', 'Baixar currículo', '/curriculo-eduardo-kipper.pdf'],
    ['/contato', 'Baixar currículo', '/curriculo-eduardo-kipper.pdf'],
    ['/en', 'Download résumé', '/resume-eduardo-kipper.pdf'],
    ['/en/contact', 'Download résumé', '/resume-eduardo-kipper.pdf'],
  ])('oferece em %s o currículo no idioma da página', (path, name, href) => {
    renderRoute(path)
    const link = screen.getByRole('link', { name })
    expect(link).toHaveAttribute('href', href)
    expect(link).toHaveAttribute('download')
  })

  it('convida para a próxima página, na ordem do menu', () => {
    renderRoute('/projetos')
    const next = screen.getByRole('navigation', { name: 'A seguir' })
    expect(within(next).getByRole('link')).toHaveAttribute('href', '/sobre')
  })
})

describe('busca rápida', () => {
  it('abre com Ctrl+K e leva a um projeto', async () => {
    const user = userEvent.setup()
    const { router } = renderRoute('/')
    await user.keyboard('{Control>}k{/Control}')

    const input = screen.getByRole('combobox', { name: 'Buscar seção, projeto ou link' })
    await user.type(input, 'hotelbeds')
    expect(screen.getAllByRole('option')).toHaveLength(1)

    await user.keyboard('{Enter}')
    expect(router.state.location.pathname).toBe('/projetos/automacao-hotelbeds')
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('encontra destinos pelo caminho e troca de idioma', async () => {
    const user = userEvent.setup()
    const { router } = renderRoute('/projetos/automacao-caixa')
    await user.click(screen.getByRole('button', { name: /Buscar/ }))

    await user.type(screen.getByRole('combobox'), '/en')
    const option = screen.getByRole('option', { name: /Ver em inglês/ })
    expect(option).toHaveAttribute('aria-selected', 'true')

    await user.keyboard('{Enter}')
    expect(router.state.location.pathname).toBe('/en/projects/automacao-caixa')
  })

  it('abre pela capa e encontra o currículo e as seções da página Sobre', async () => {
    const user = userEvent.setup()
    const { router } = renderRoute('/')
    await user.click(screen.getByRole('button', { name: /Para onde você quer ir/ }))

    const input = screen.getByRole('combobox')
    await user.type(input, 'curriculo')
    expect(screen.getByRole('option', { name: /Baixar currículo/ })).toBeInTheDocument()

    await user.clear(input)
    await user.type(input, 'fora do codigo')
    await user.keyboard('{Enter}')
    expect(router.state.location.pathname).toBe('/sobre')
    expect(router.state.location.hash).toBe('#alem')
  })

  it('avisa quando nada é encontrado', async () => {
    const user = userEvent.setup()
    renderRoute('/en')
    await user.keyboard('{Control>}k{/Control}')
    await user.type(screen.getByRole('combobox'), 'zzz')
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(screen.getByText(/Nothing found/)).toBeInTheDocument()
  })
})
