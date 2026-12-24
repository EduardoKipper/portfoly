import { Fragment, type CSSProperties, type ReactNode } from 'react'
import { BELT, GAP, UNIT, faceLights, isoPoints, onFloor, stationX } from './isometric'

/*
 * Linha de produção isométrica, desenhada em código: cada resultado do site é uma estação, e a
 * quantidade de luzes, consoles ou placas é o próprio número do resultado. A rolagem define
 * --s (posição na linha, em estações) e --cam (câmera); o CSS monta as peças a partir disso.
 * Decorativa: os números e textos ficam na lista ao lado.
 */

export type StationKind = 'machine' | 'team' | 'stack'

export interface Station {
  kind: StationKind
  /** Quantas luzes, consoles ou placas a estação tem. */
  amount: number
}

type Tone = 'ink' | 'steel' | 'orange'

const vars = (values: Record<`--${string}`, number>) => values as CSSProperties

interface BoxProps {
  x: number
  y: number
  z?: number
  w: number
  d: number
  h: number
  tone?: Tone
}

/** Bloco isométrico: só as três faces visíveis. */
function Box({ x, y, z = 0, w, d, h, tone = 'ink' }: BoxProps) {
  const [x1, y1, z1] = [x + w, y + d, z + h]
  return (
    <g className={`iso iso--${tone}`}>
      <polygon
        className="iso__left"
        points={isoPoints([x, y1, z1], [x1, y1, z1], [x1, y1, z], [x, y1, z])}
      />
      <polygon
        className="iso__right"
        points={isoPoints([x1, y, z1], [x1, y1, z1], [x1, y1, z], [x1, y, z])}
      />
      <polygon
        className="iso__top"
        points={isoPoints([x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1])}
      />
    </g>
  )
}

/** Peça que desce e encaixa quando a rolagem chega em `at` (fração da montagem da estação). */
function Part({ at, children }: { at: number; children: ReactNode }) {
  return (
    <g className="line__part" style={vars({ '--at': at })}>
      {children}
    </g>
  )
}

/** Máquina sobre a esteira: a primeira recebe papéis soltos; de todas saem blocos laranja. */
function Machine({ x, amount }: { x: number; amount: number }) {
  const lights = faceLights(amount, { x0: x - 1.2, x1: x + 1.2, z0: 0.55, z1: 2.35, y: 1.9 })
  return (
    <>
      <Part at={0}>
        <Box x={x - 1.5} y={-0.7} w={3} d={2.6} h={2.7} />
        {/* As janelas apagadas fazem parte do corpo: fora dele apareceriam antes da máquina. */}
        {lights.map((points, index) => (
          <polygon key={index} className="line__socket" points={points} />
        ))}
      </Part>
      <Part at={0.1}>
        {/* Saída da esteira, iluminada por dentro */}
        <polygon
          className="line__mouth"
          points={isoPoints(
            [x + 1.5, 0.05, 1.35],
            [x + 1.5, 1.15, 1.35],
            [x + 1.5, 1.15, BELT.h],
            [x + 1.5, 0.05, BELT.h],
          )}
        />
        <Box x={x - 1} y={-0.4} z={2.7} w={0.7} d={0.7} h={1} tone="steel" />
        <Box x={x + 0.1} y={-0.3} z={2.7} w={1} d={1.5} h={0.25} tone="steel" />
      </Part>
      {lights.map((points, index) => (
        <polygon
          key={index}
          className="line__light"
          style={vars({ '--at': index / amount })}
          points={points}
        />
      ))}
    </>
  )
}

/** Posições dos consoles da equipe: metade atrás da esteira, metade na frente. */
function teamSpots(x: number, amount: number) {
  const perSide = Math.ceil(amount / 2)
  const step = Math.min(1.7, 4.6 / perSide)
  return Array.from({ length: amount }, (_, index) => {
    const behind = index < perSide
    const column = behind ? index : index - perSide
    return {
      index,
      behind,
      x: x + (column - (perSide - 1) / 2) * step,
      y: behind ? -2.2 : 2.5,
    }
  })
}

/** Um console por pessoa, ligado à esteira por um cabo no chão; a tela acende em sequência. */
function Consoles({ x, amount, side }: { x: number; amount: number; side: 'behind' | 'front' }) {
  return teamSpots(x, amount)
    .filter((spot) => spot.behind === (side === 'behind'))
    .map((spot) => {
      const height = spot.behind ? 1.5 : 1.05
      const buildAt = (spot.index / amount) * 0.5
      const [x0, x1] = [spot.x - 0.28, spot.x + 0.28]
      const screen = isoPoints(
        [x0, spot.y + 0.9, height - 0.15],
        [x1, spot.y + 0.9, height - 0.15],
        [x1, spot.y + 0.9, height - 0.65],
        [x0, spot.y + 0.9, height - 0.65],
      )
      return (
        <g key={spot.index}>
          <polyline
            className="line__cable"
            style={vars({ '--at': buildAt })}
            points={isoPoints(
              [spot.x, spot.behind ? spot.y + 0.9 : BELT.d, 0],
              [spot.x, spot.behind ? 0 : spot.y, 0],
            )}
          />
          <Part at={buildAt}>
            <Box x={spot.x - 0.45} y={spot.y} w={0.9} d={0.9} h={height} />
            <polygon className="line__socket" points={screen} />
          </Part>
          <polygon
            className="line__light"
            style={vars({ '--at': spot.index / amount })}
            points={screen}
          />
        </g>
      )
    })
}

/** Pilha ao lado da esteira: uma placa por hora economizada, caindo uma a uma. */
function Stack({ x, amount }: { x: number; amount: number }) {
  const step = Math.min(0.34, 2.9 / amount)
  return (
    <>
      <Part at={0}>
        <Box x={x - 1.35} y={2.1} w={2.7} d={2.1} h={0.35} />
      </Part>
      {Array.from({ length: amount }, (_, index) => (
        <g key={index} className="line__slab" style={vars({ '--at': index / amount })}>
          <Box
            x={x - 1.05}
            y={2.35}
            z={0.35 + index * step}
            w={2.1}
            d={1.6}
            h={step * 0.72}
            tone="orange"
          />
        </g>
      ))}
    </>
  )
}

/** Poste do pórtico, atrás da esteira, na estação da pilha. */
function GantryPost({ x }: { x: number }) {
  return (
    <Part at={0.15}>
      <Box x={x - 0.2} y={-1.1} w={0.4} d={0.4} h={2.8} />
    </Part>
  )
}

/** Viga do pórtico: fica acima da esteira, então é desenhada depois dos blocos. */
function GantryBeam({ x }: { x: number }) {
  return (
    <Part at={0.15}>
      <Box x={x - 0.2} y={-1.1} z={2.8} w={0.4} d={3.4} h={0.3} tone="steel" />
    </Part>
  )
}

const ITEM_STEP = 1.55
/** Posição do primeiro item em --s 0: ele só encosta em cada máquina quando ela já está montada. */
const ITEM_START = 0.3
/** Distância do centro da máquina até a parede de saída. */
const MACHINE_EXIT = 1.5

interface Item {
  index: number
  from: number
}

/** Itens suficientes para cobrir a linha pronta (versão estática) até o começo da esteira. */
function itemsFor(stationCount: number): Item[] {
  const length = Math.floor((stationCount * GAP + 8) / ITEM_STEP) + 1
  return Array.from({ length }, (_, index) => ({ index, from: ITEM_START - index * ITEM_STEP }))
}

/** Esteira a partir de `from`, até o fim da linha. */
function Belt({ from, to }: { from: number; to: number }) {
  return (
    <>
      <Box x={from} y={0} w={to - from} d={BELT.d} h={BELT.h} />
      <polyline
        className="line__rail"
        points={isoPoints([from, BELT.d, BELT.h], [to, BELT.d, BELT.h])}
      />
    </>
  )
}

interface BlockRunProps {
  items: Item[]
  start: number
  end: number
  beltEnd: number
}

/**
 * Trecho depois de uma máquina: a esteira e os blocos que saem dela. O recorte é o caminho dos
 * blocos a partir da parede de saída; o que ainda está dentro da máquina não aparece.
 */
function BlockRun({ items, start, end, beltEnd }: BlockRunProps) {
  const exit = start + MACHINE_EXIT
  const clip = `line-exit-${start}`
  const [y0, y1, z0, z1] = [0.22, 0.98, BELT.h - 0.03, BELT.h + 0.63]
  return (
    <>
      <Belt from={exit} to={beltEnd} />
      <clipPath id={clip}>
        <polygon
          points={isoPoints(
            [exit, y0, z1],
            [beltEnd, y0, z1],
            [beltEnd, y0, z0],
            [beltEnd, y1, z0],
            [exit, y1, z0],
            [exit, y1, z1],
          )}
        />
      </clipPath>
      <g
        className="line__run"
        clipPath={`url(#${clip})`}
        style={vars({ '--start': start, '--end': end })}
      >
        {items.map(({ index, from }) => (
          <g key={index} className="line__item" style={vars({ '--from': from })}>
            <Box x={-0.35} y={0.25} z={BELT.h} w={0.7} d={0.7} h={0.6} tone="orange" />
          </g>
        ))}
      </g>
    </>
  )
}

export function ProductionLine({ stations }: { stations: Station[] }) {
  const last = stationX(stations.length - 1)
  // Além de onde o primeiro item chega no fim da rolagem (last + 6,46): nenhum some à vista.
  const beltEnd = last + 7.5
  const itemsEnd = beltEnd - 0.4
  const items = itemsFor(stations.length)
  const machines = stations.flatMap(({ kind, amount }, index) =>
    kind === 'machine' ? [{ index, amount, x: stationX(index) }] : [],
  )
  const floor = Array.from({ length: Math.ceil((beltEnd + 16) / 2) }, (_, index) => index * 2 - 10)

  return (
    <svg
      className="line__svg"
      viewBox="-430 -390 860 780"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      style={vars({
        '--gap': GAP,
        '--unit': UNIT,
        '--stations': stations.length,
      })}
    >
      <g className="line__world">
        {/* Chão em lotes, como o mapa de um jogo de construção */}
        <g className="line__floor">
          {floor.map((x) => (
            <polyline key={`x${x}`} points={isoPoints([x, -8, 0], [x, 10, 0])} />
          ))}
          {[-8, -6, -4, -2, 0, 2, 4, 6, 8, 10].map((y) => (
            <polyline key={`y${y}`} points={isoPoints([-10, y, 0], [beltEnd + 6, y, 0])} />
          ))}
        </g>

        {stations.map(({ kind, amount }, index) => (
          <g key={index} className="line__station" style={vars({ '--i': index })}>
            {kind === 'team' && <Consoles x={stationX(index)} amount={amount} side="behind" />}
            {kind === 'stack' && <GantryPost x={stationX(index)} />}
          </g>
        ))}

        <Belt from={-9} to={beltEnd} />

        {/* Papéis soltos, até a primeira máquina */}
        <g
          className="line__run"
          style={vars({ '--start': -100, '--end': machines[0]?.x ?? itemsEnd })}
        >
          {items.map(({ index, from }) => (
            <g
              key={index}
              className="line__item line__item--paper"
              style={vars({ '--from': from })}
            >
              <polygon
                points={onFloor(0.6, index % 3 === 0 ? 14 : index % 3 === 1 ? -11 : 5, 0.34)}
              />
              <polygon points={onFloor(0.6, index % 2 === 0 ? -9 : 18, 0.42)} />
            </g>
          ))}
        </g>

        {/*
         * De trás para a frente: cada máquina e, depois dela, o trecho que sai dela. Assim a
         * próxima máquina cobre os blocos que entram nela, em vez de eles passarem por cima.
         */}
        {machines.map(({ index, amount, x }, order) => (
          <Fragment key={index}>
            <g className="line__station" style={vars({ '--i': index })}>
              <Machine x={x} amount={amount} />
            </g>
            <BlockRun
              items={items}
              start={x}
              end={machines[order + 1]?.x ?? itemsEnd}
              beltEnd={beltEnd}
            />
          </Fragment>
        ))}

        {stations.map(({ kind, amount }, index) => (
          <g key={index} className="line__station" style={vars({ '--i': index })}>
            {kind === 'team' && <Consoles x={stationX(index)} amount={amount} side="front" />}
            {kind === 'stack' && (
              <>
                <GantryBeam x={stationX(index)} />
                <Stack x={stationX(index)} amount={amount} />
              </>
            )}
          </g>
        ))}
      </g>
    </svg>
  )
}
