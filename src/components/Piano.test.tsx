import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { playNote } from '../lib/pianoSound'
import { Piano } from './Piano'

vi.mock('../lib/pianoSound', () => ({ playNote: vi.fn(), unlockSound: vi.fn() }))

const key = (name: string) => screen.getByRole('button', { name })

function renderPiano() {
  return render(
    <>
      <Piano label="Piano" hint="Toque nas teclas." />
      <a href="#depois">Depois</a>
    </>,
  )
}

describe('Piano', () => {
  beforeEach(() => vi.mocked(playNote).mockClear())

  it('toca uma vez a nota clicada, e não toca nada antes disso', async () => {
    renderPiano()
    expect(playNote).not.toHaveBeenCalled()
    await userEvent.click(key('C♯4'))
    expect(vi.mocked(playNote).mock.calls).toEqual([[61]])
  })

  it('toca com o clique sem ponteiro dos leitores de tela', () => {
    renderPiano()
    fireEvent.click(key('E4'))
    expect(vi.mocked(playNote).mock.calls).toEqual([[64]])
  })

  it('com o foco no piano, as letras tocam a partir do C4 e soltar apaga a tecla', async () => {
    const user = userEvent.setup()
    renderPiano()
    await user.tab()
    await user.keyboard('{a>}')
    expect(key('C4')).toHaveAttribute('data-pressed', 'true')
    await user.keyboard('{/a}wk')
    expect(key('C4')).toHaveAttribute('data-pressed', 'false')
    expect(vi.mocked(playNote).mock.calls).toEqual([[60], [61], [72]])
  })

  it('não toca com o foco fora do piano nem com Ctrl, ⌘ ou Alt', async () => {
    const user = userEvent.setup()
    renderPiano()
    await user.keyboard('a')
    await user.tab()
    // fireEvent devolve false quando alguém chama preventDefault; a busca do site precisa do evento.
    expect(fireEvent.keyDown(key('C4'), { key: 'k', ctrlKey: true })).toBe(true)
    expect(fireEvent.keyDown(key('C4'), { key: 'k', metaKey: true })).toBe(true)
    expect(fireEvent.keyDown(key('C4'), { key: 'a', altKey: true })).toBe(true)
    expect(playNote).not.toHaveBeenCalled()
  })

  it('é uma única parada de Tab; as setas mudam a tecla e Enter e Espaço tocam', async () => {
    const user = userEvent.setup()
    renderPiano()
    await user.tab()
    expect(key('C4')).toHaveFocus()
    await user.keyboard('{ArrowRight}{Enter}{ArrowRight} ')
    expect(key('D4')).toHaveFocus()
    expect(vi.mocked(playNote).mock.calls).toEqual([[61], [62]])
    await user.tab()
    expect(screen.getByRole('link', { name: 'Depois' })).toHaveFocus()
  })

  it('não tem violações de acessibilidade', async () => {
    const { container } = renderPiano()
    // O jsdom não calcula estilos; contraste é verificado em src/styles/contrast.test.ts.
    const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })
    expect(results.violations.map(({ id }) => id)).toEqual([])
  }, 20_000)
})
