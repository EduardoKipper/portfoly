import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProductionLine, type Station } from './ProductionLine'

const follows = (first: Element, second: Element) =>
  Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)

function renderLine(stations: Station[]) {
  const { container } = render(<ProductionLine stations={stations} />)
  const runs = [...container.querySelectorAll<SVGGElement>('.line__run')]
  const machines = [...container.querySelectorAll('.line__mouth')].map((mouth) =>
    mouth.closest('.line__station')!,
  )
  const range = (run: SVGGElement) => [
    Number(run.style.getPropertyValue('--start')),
    Number(run.style.getPropertyValue('--end')),
  ]
  return { container, runs, machines, range }
}

describe('ProductionLine', () => {
  it('desenha cada trecho depois da máquina de onde sai e antes da máquina em que entra', () => {
    const { runs, machines } = renderLine([
      { kind: 'machine', amount: 25 },
      { kind: 'stack', amount: 16 },
      { kind: 'machine', amount: 8 },
    ])
    expect(machines).toHaveLength(2)
    expect(runs).toHaveLength(3)
    machines.forEach((machine, index) => {
      expect(follows(runs[index], machine)).toBe(true)
      expect(follows(machine, runs[index + 1])).toBe(true)
    })
  })

  it('troca o item no centro das máquinas, sem sobra nem falta entre os trechos', () => {
    const { runs, range } = renderLine([
      { kind: 'machine', amount: 3 },
      { kind: 'machine', amount: 3 },
      { kind: 'team', amount: 2 },
    ])
    const ranges = runs.map(range)
    ranges.slice(1).forEach(([start], index) => expect(start).toBe(ranges[index][1]))
  })

  it('recorta os blocos pela saída da máquina de cada trecho', () => {
    const { container, runs } = renderLine([
      { kind: 'machine', amount: 3 },
      { kind: 'machine', amount: 3 },
    ])
    const ids = runs.slice(1).map((run) => run.getAttribute('clip-path')?.match(/#(.+)\)/)?.[1])
    expect(new Set(ids).size).toBe(2)
    ids.forEach((id) => expect(container.querySelector(`clipPath[id="${id}"]`)).not.toBeNull())
  })

  it('desenha a viga do pórtico depois dos blocos que passam por baixo dela', () => {
    const { container, runs } = renderLine([
      { kind: 'machine', amount: 3 },
      { kind: 'stack', amount: 4 },
      { kind: 'machine', amount: 3 },
    ])
    const beam = container
      .querySelector('.line__slab')!
      .closest('.line__station')!
      .querySelector('.iso--steel')!
    expect(beam).not.toBeNull()
    runs.forEach((run) => expect(follows(run, beam)).toBe(true))
  })

  it('funciona sem nenhuma máquina', () => {
    const { runs, machines } = renderLine([{ kind: 'team', amount: 4 }])
    expect(machines).toHaveLength(0)
    expect(runs).toHaveLength(1)
  })
})
