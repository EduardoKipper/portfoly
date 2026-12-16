import type { IconProps } from '@phosphor-icons/react'

/**
 * Props comuns dos ícones do Phosphor (versão SSR, que funciona na pré-renderização).
 * São sempre decorativos: o texto ao lado dá o nome acessível. Peso bold, que acompanha a fonte
 * dos botões, e tamanho em pixels inteiros (20 px; 16 px em texto pequeno, ver components.css),
 * para o traço não ficar borrado.
 */
export const iconProps: IconProps = {
  size: '1.25rem',
  weight: 'bold',
  'aria-hidden': true,
  focusable: false,
  className: 'icon',
}
