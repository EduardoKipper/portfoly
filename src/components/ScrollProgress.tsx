import './ScrollProgress.css'

/**
 * Linha Âmbar sob o cabeçalho que acompanha a rolagem da página. Decorativa.
 * Usa animação ligada à rolagem do próprio CSS; navegadores sem suporte simplesmente não a mostram.
 */
export function ScrollProgress() {
  return <div className="scroll-progress" aria-hidden="true" />
}
