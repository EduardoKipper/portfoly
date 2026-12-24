/* Geometria da linha de produção: coordenadas do mundo (x, y no chão; z para cima) → tela. */

export type Point3 = readonly [x: number, y: number, z: number]

/** Pixels por unidade do mundo. */
export const UNIT = 56

/** Distância entre estações, em unidades. */
export const GAP = 7

export const BELT = { d: 1.2, h: 0.35 } as const

const COS = Math.cos(Math.PI / 6)
const SIN = 0.5

const round = (value: number) => Math.round(value * 10) / 10

function project([x, y, z]: Point3): string {
  return `${round((x - y) * COS * UNIT)},${round((x + y) * SIN * UNIT - z * UNIT)}`
}

export function isoPoints(...points: Point3[]): string {
  return points.map(project).join(' ')
}

export function stationX(index: number): number {
  return index * GAP
}

/** Folha de papel sobre a esteira, girada em `degrees` para parecer jogada à mão. */
export function onFloor(centerY: number, degrees: number, lift: number): string {
  const angle = (degrees * Math.PI) / 180
  const [halfW, halfD] = [0.42, 0.3]
  const corners: [number, number][] = [
    [-halfW, -halfD],
    [halfW, -halfD],
    [halfW, halfD],
    [-halfW, halfD],
  ]
  return isoPoints(
    ...corners.map(([x, y]): Point3 => [
      x * Math.cos(angle) - y * Math.sin(angle),
      centerY + x * Math.sin(angle) + y * Math.cos(angle),
      lift,
    ]),
  )
}

interface Face {
  x0: number
  x1: number
  z0: number
  z1: number
  y: number
}

/** Distribui `amount` luzes numa grade na face esquerda de um bloco, de cima para baixo. */
export function faceLights(amount: number, { x0, x1, z0, z1, y }: Face): string[] {
  const columns = Math.ceil(Math.sqrt(amount))
  const rows = Math.ceil(amount / columns)
  const [cellW, cellH] = [(x1 - x0) / columns, (z1 - z0) / rows]
  const [padW, padH] = [cellW * 0.18, cellH * 0.2]

  return Array.from({ length: amount }, (_, index) => {
    const left = x0 + (index % columns) * cellW + padW
    const right = left + cellW - 2 * padW
    const top = z1 - Math.floor(index / columns) * cellH - padH
    const bottom = top - cellH + 2 * padH
    return isoPoints([left, y, top], [right, y, top], [right, y, bottom], [left, y, bottom])
  })
}
