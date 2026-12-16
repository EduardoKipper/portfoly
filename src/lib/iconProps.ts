import type { IconBaseProps } from 'react-icons'

/**
 * Props comuns dos ícones (react-icons, Font Awesome 6). São sempre decorativos: o texto ao lado
 * dá o nome acessível. Tamanho em pixels inteiros (20 px; 16 px em texto pequeno, ver
 * components.css), para o traço não ficar borrado.
 */
export const iconProps: IconBaseProps = {
  size: '1.25rem',
  'aria-hidden': true,
  focusable: false,
  className: 'icon',
}
