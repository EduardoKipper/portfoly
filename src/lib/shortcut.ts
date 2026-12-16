import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const isApplePlatform = () => /mac|iphone|ipad/i.test(navigator.userAgent)

/**
 * Rótulo do atalho da busca rápida conforme o sistema do visitante. No HTML pré-renderizado
 * vale "Ctrl K"; no Mac ele troca para "⌘K" depois da hidratação, sem divergência.
 */
export function useShortcutLabel(): string {
  return useSyncExternalStore(
    subscribe,
    () => (isApplePlatform() ? '⌘K' : 'Ctrl K'),
    () => 'Ctrl K',
  )
}

/** Verdadeiro para Ctrl+K (ou ⌘K), o atalho que abre e fecha a busca rápida. */
export function isPaletteShortcut(event: KeyboardEvent): boolean {
  return (event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k'
}
