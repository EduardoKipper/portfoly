import { useEffect, useState } from 'react'

/**
 * Seção da página principal que está em leitura, para marcar o item do menu.
 * Sem IntersectionObserver (pré-renderização, testes) nenhuma seção fica marcada.
 */
export function useActiveSection(anchors: readonly string[], enabled: boolean): string | null {
  const [active, setActive] = useState<string | null>(null)
  const key = anchors.join('|')

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return
    const elements = key
      .split('|')
      .map((anchor) => document.getElementById(anchor))
      .filter((element): element is HTMLElement => element !== null)
    const visible = new Map<string, boolean>()

    // Uma faixa estreita no terço superior da tela decide qual seção está em leitura.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting)
        const current = elements.find((element) => visible.get(element.id))
        setActive(current?.id ?? null)
      },
      { rootMargin: '-30% 0px -65% 0px' },
    )
    for (const element of elements) observer.observe(element)
    return () => observer.disconnect()
  }, [key, enabled])

  return enabled ? active : null
}
