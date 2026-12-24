import type { ReactNode } from 'react'
import { Piano } from '../components/Piano'
import type { LocaleContent } from '../i18n/content'
import { useContent } from '../i18n/LocaleContext'
import './Beyond.css'

type Topic = LocaleContent['home']['beyond']['items'][number]['topic']

/** Desenhos em linha, feitos para o site: traço branco e um único detalhe laranja (.is-lit). */
const drawings: Record<Topic, ReactNode> = {
  // Pauta com uma frase curta; a última nota está acesa
  music: (
    <>
      <path d="M1 16h126M1 26h126M1 36h126M1 46h126M1 56h126" opacity="0.45" />
      <path d="M30 48V20l26-6v28" />
      <path d="M30 27l26-6" />
      <ellipse cx="25" cy="49" rx="5.5" ry="4" transform="rotate(-18 25 49)" />
      <ellipse cx="51" cy="43" rx="5.5" ry="4" transform="rotate(-18 51 43)" />
      <path d="M81 52V24" />
      <ellipse cx="76" cy="53" rx="5.5" ry="4" transform="rotate(-18 76 53)" />
      <path className="is-lit" d="M109 32V6c1 7 9 7 8 16" />
      <ellipse
        className="is-lit is-filled"
        cx="104"
        cy="33"
        rx="5.5"
        ry="4"
        transform="rotate(-18 104 33)"
      />
    </>
  ),
  // Mapa dobrado com uma rota até o destino
  games: (
    <g transform="translate(-7 0)">
      <path d="M8 18l37-10 38 10 37-10v46L83 64 45 54 8 64z" />
      <path d="M45 8v46M83 18v46" opacity="0.45" />
      <path d="M18 34l6-9 6 9M27 34l5-7 5 7" />
      <path d="M20 50c12-7 20 2 32-5s18-14 40-10" strokeDasharray="4 5" />
      <path className="is-lit is-filled" d="M100 36c-5-6-7-9-7-12a7 7 0 0 1 14 0c0 3-2 6-7 12z" />
    </g>
  ),
  // Esteira levando blocos para dentro de uma máquina
  logic: (
    <>
      <rect x="1" y="50" width="126" height="14" rx="7" />
      <circle cx="10" cy="57" r="2.5" />
      <circle cx="37" cy="57" r="2.5" />
      <circle cx="64" cy="57" r="2.5" />
      <circle cx="91" cy="57" r="2.5" />
      <circle cx="118" cy="57" r="2.5" />
      <rect x="8" y="34" width="16" height="16" />
      <rect className="is-lit is-filled" x="36" y="34" width="16" height="16" />
      <path d="M72 34h-8v16" />
      <path d="M72 50V16h46v34" />
      <path d="M82 16V6h9v10M100 16v-6h9v6" />
      <circle cx="95" cy="33" r="8" />
      <path d="M95 25v16M87 33h16" opacity="0.45" />
    </>
  ),
  // Circuito fictício com um carro na pista
  racing: (
    <g transform="translate(-8 0)">
      <path d="M22 60h60c8 0 10-6 16-10l20-13c8-5 6-17-4-18l-20-2c-7-1-9 5-15 9s-13 3-15-4l-3-9C59 6 51 5 47 11L34 31c-3 5-8 5-13 7C5 43 6 60 22 60z" />
      <path d="M46 55v10M50 55v10" />
      <circle className="is-lit is-filled" cx="98" cy="50" r="5" />
    </g>
  ),
}

export function Beyond() {
  const { beyond } = useContent().home

  return (
    <section id="alem" className="section panel scene-dark beyond" aria-labelledby="alem-titulo">
      <div className="container">
        <h2 id="alem-titulo">{beyond.title}</h2>
        <ul className="beyond__items">
          {beyond.items.map((item) => (
            <li key={item.topic} className="beyond__item">
              <svg
                className="beyond__drawing"
                viewBox="0 0 128 72"
                width="128"
                height="72"
                aria-hidden="true"
              >
                {drawings[item.topic]}
              </svg>
              <h3>{item.title}</h3>
              <p className="muted">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
      <Piano label={beyond.piano.label} hint={beyond.piano.hint} />
    </section>
  )
}
