import type { ReactNode } from 'react'
import type { Locale } from '../i18n/locales'

/*
 * Capas geradas dos projetos: diagramas em SVG feitos só de caixas, linhas e setas, no estilo do
 * site. Mostram como cada solução se encaixa (fluxo, arquitetura, dados), sem simular uma
 * interface real. O texto vem da lista de tecnologias de cada projeto ou de rótulos curtos
 * neutros, nos dois idiomas. Quando um projeto ganhar captura de tela, `project.cover` assume.
 */

type Tone = 'muted' | 'accent' | 'success' | 'rose'

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

interface NodeProps extends Rect {
  label?: string
  tone?: Tone
  dashed?: boolean
}

const COVER_SIZE = { width: 640, height: 360 }

const BOX_H = 64

function Node({ x, y, w, h, label, tone = 'muted', dashed }: NodeProps) {
  return (
    <g className="cv-node" data-tone={tone}>
      <rect x={x} y={y} width={w} height={h} strokeDasharray={dashed ? '6 5' : undefined} />
      {label && (
        <text x={x + w / 2} y={y + h / 2}>
          {label}
        </text>
      )}
    </g>
  )
}

/** Seta entre duas caixas: horizontal quando uma está ao lado da outra, senão vertical. */
function Arrow({ from, to, tone = 'accent' }: { from: Rect; to: Rect; tone?: Tone }) {
  const fcx = from.x + from.w / 2
  const fcy = from.y + from.h / 2
  const tcx = to.x + to.w / 2
  const tcy = to.y + to.h / 2
  let [x1, y1, x2, y2] = [0, 0, 0, 0]
  if (to.x >= from.x + from.w) [x1, y1, x2, y2] = [from.x + from.w, fcy, to.x, tcy]
  else if (to.x + to.w <= from.x) [x1, y1, x2, y2] = [from.x, fcy, to.x + to.w, tcy]
  else if (to.y > from.y) [x1, y1, x2, y2] = [fcx, from.y + from.h, tcx, to.y]
  else [x1, y1, x2, y2] = [fcx, from.y, tcx, to.y + to.h]

  const angle = Math.atan2(y2 - y1, x2 - x1)
  const head = 9
  const spread = 0.45
  const bx = x2 - head * Math.cos(angle)
  const by = y2 - head * Math.sin(angle)
  const wing = (sign: number) =>
    `${x2 - head * 1.3 * Math.cos(angle + sign * spread)},${y2 - head * 1.3 * Math.sin(angle + sign * spread)}`
  return (
    <g className="cv-arrow" data-tone={tone}>
      <line x1={x1} y1={y1} x2={bx} y2={by} />
      <polygon points={`${x2},${y2} ${wing(1)} ${wing(-1)}`} />
    </g>
  )
}

function Caption({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text className="cv-caption" x={x} y={y}>
      {children}
    </text>
  )
}

function Phone({ x, y }: { x: number; y: number }) {
  const w = 96
  const h = 200
  return (
    <g className="cv-node" data-tone="muted">
      <rect x={x} y={y} width={w} height={h} />
      <rect className="cv-fill" x={x + 10} y={y + 12} width={w - 20} height={14} />
      <rect x={x + 10} y={y + 40} width={w - 20} height={44} />
      <rect x={x + 10} y={y + 96} width={w - 20} height={28} />
      <rect x={x + 10} y={y + 134} width={w - 20} height={28} />
      <rect className="cv-fill" x={x + 10} y={y + h - 26} width={w - 20} height={14} />
    </g>
  )
}

type Cover = (t: (pt: string, en: string) => string) => ReactNode

const covers: Record<string, Cover> = {
  'sistema-interno-arquivos-comunicacao': () => {
    const app = { x: 30, y: 148, w: 130, h: BOX_H }
    const api = { x: 250, y: 148, w: 130, h: BOX_H }
    const db = { x: 470, y: 52, w: 140, h: BOX_H }
    const redis = { x: 470, y: 148, w: 140, h: BOX_H }
    const jwt = { x: 250, y: 252, w: 130, h: 48 }
    return (
      <>
        <Node x={225} y={24} w={405} h={312} dashed />
        <Caption x={237} y={46}>
          Docker
        </Caption>
        <Node {...app} label="React" />
        <Node {...api} label="API" tone="accent" />
        <Node {...db} label="PostgreSQL" />
        <Node {...redis} label="Redis" />
        <Node {...jwt} label="JWT" tone="rose" />
        <Arrow from={app} to={api} />
        <Arrow from={api} to={db} />
        <Arrow from={api} to={redis} />
        <Arrow from={jwt} to={api} tone="rose" />
      </>
    )
  },

  'automacao-hotelbeds': (t) => {
    const a = { x: 30, y: 148, w: 150, h: BOX_H }
    const b = { x: 245, y: 148, w: 150, h: BOX_H }
    const c = { x: 460, y: 148, w: 150, h: BOX_H }
    return (
      <>
        <Node {...a} label="Hotelbeds" />
        <Node {...b} label="Python" tone="accent" />
        <Node {...c} label={t('Lançamentos', 'Entries')} tone="success" />
        <Arrow from={a} to={b} />
        <Arrow from={b} to={c} tone="success" />
        <Caption x={30} y={270}>
          {t('sem etapas manuais', 'no manual steps')}
        </Caption>
      </>
    )
  },

  'aplicativo-gestao-interna': (t) => {
    const phones = [60, 272, 484].map((x) => ({ x, y: 50, w: 96, h: 200 }))
    return (
      <>
        {phones.map((phone) => (
          <Phone key={phone.x} x={phone.x} y={phone.y} />
        ))}
        <Arrow from={phones[0]} to={phones[1]} />
        <Arrow from={phones[1]} to={phones[2]} />
        <Caption x={60} y={290}>
          {t('Telas', 'Screens')}
        </Caption>
        <Caption x={272} y={290}>
          {t('Navegação', 'Navigation')}
        </Caption>
        <Caption x={484} y={290}>
          APIs REST
        </Caption>
      </>
    )
  },

  'conciliacao-cartoes-virtuais': (t) => {
    const cielo = { x: 30, y: 60, w: 140, h: BOX_H }
    const hunit = { x: 30, y: 236, w: 140, h: BOX_H }
    const py = { x: 250, y: 148, w: 140, h: BOX_H }
    const bi = { x: 470, y: 60, w: 140, h: BOX_H }
    const diff = { x: 470, y: 236, w: 140, h: BOX_H }
    return (
      <>
        <Node {...cielo} label="Cielo" />
        <Node {...hunit} label="Hunit" />
        <Node {...py} label="Python" tone="accent" />
        <Node {...bi} label="Power BI" />
        <Node {...diff} label={t('Divergências', 'Mismatches')} tone="rose" />
        <Arrow from={cielo} to={py} />
        <Arrow from={hunit} to={py} />
        <Arrow from={py} to={bi} />
        <Arrow from={py} to={diff} tone="rose" />
      </>
    )
  },

  'automacao-caixa': (t) => {
    const steps = [t('Etapas', 'Steps'), t('Validação', 'Validation'), 'Python', t('Caixa', 'Cash')]
    const boxes = steps.map((_, index) => ({ x: 20 + index * 160, y: 148, w: 120, h: BOX_H }))
    return (
      <>
        {boxes.map((box, index) => (
          <Node
            key={steps[index]}
            {...box}
            label={steps[index]}
            tone={index === 2 ? 'accent' : index === 3 ? 'success' : 'muted'}
          />
        ))}
        {boxes.slice(1).map((box, index) => (
          <Arrow
            key={index}
            from={boxes[index]}
            to={box}
            tone={index === 2 ? 'success' : 'accent'}
          />
        ))}
        <Caption x={20} y={270}>
          {t('processo padronizado', 'standardized process')}
        </Caption>
      </>
    )
  },

  'bi-faturamento-cartoes': () => {
    const heights = [70, 110, 90, 150, 120, 190, 160]
    const baseline = 290
    const points = heights.map((h, i) => `${86 + i * 76},${baseline - h - 28}`).join(' ')
    return (
      <>
        <Node x={30} y={30} w={580} h={290} />
        <Caption x={50} y={62}>
          Power BI
        </Caption>
        <line className="cv-axis" x1={56} y1={baseline} x2={594} y2={baseline} />
        {heights.map((h, i) => (
          <rect
            key={i}
            className="cv-bar"
            data-tone={i === 5 ? 'success' : 'accent'}
            x={64 + i * 76}
            y={baseline - h}
            width={44}
            height={h}
          />
        ))}
        <polyline className="cv-trend" points={points} />
      </>
    )
  },

  'formulario-notas-fiscais': (t) => {
    const form = { x: 40, y: 40, w: 200, h: 280 }
    const back = { x: 320, y: 148, w: 130, h: BOX_H }
    const store = { x: 490, y: 148, w: 120, h: BOX_H }
    return (
      <>
        <Node {...form} />
        <Caption x={58} y={72}>
          React
        </Caption>
        {[100, 150, 200].map((y) => (
          <rect key={y} className="cv-field" x={58} y={y} width={164} height={28} />
        ))}
        <rect className="cv-fill" x={58} y={262} width={90} height={32} />
        <Node {...back} label="Backend" tone="accent" />
        <Node {...store} label={t('Notas', 'Invoices')} tone="success" />
        <Arrow from={{ ...form, y: 148, h: BOX_H }} to={back} />
        <Arrow from={back} to={store} tone="success" />
      </>
    )
  },
}

/** Diagrama do projeto em SVG; não renderiza nada se o projeto não tem um. */
export function CoverDiagram({ slug, locale }: { slug: string; locale: Locale }) {
  const cover = covers[slug]
  if (!cover) return null
  return (
    <svg viewBox={`0 0 ${COVER_SIZE.width} ${COVER_SIZE.height}`} focusable="false">
      {cover((pt, en) => (locale === 'en' ? en : pt))}
    </svg>
  )
}
