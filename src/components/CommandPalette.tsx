import {
  FaArrowTurnDown,
  FaDownload,
  FaEnvelope,
  FaFolder,
  FaHashtag,
  FaLanguage,
  FaMagnifyingGlass,
} from 'react-icons/fa6'
import * as m from 'motion/react-m'
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useContent, useLocale } from '../i18n/LocaleContext'
import { buildCommands, filterCommands, type Command } from './commands'
import { LinkIcon } from './icons'
import { iconProps } from '../lib/iconProps'
import './CommandPalette.css'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

/**
 * Busca rápida (Ctrl K / ⌘K): leva a seções, projetos, links e à troca de idioma.
 * Usa o <dialog> nativo, que prende o foco e o devolve a quem abriu ao fechar.
 */
export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { site } = useContent()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  // Clique no fundo escurecido, fora da caixa, fecha a busca.
  function onBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-label={site.palette.title}
      onClose={onClose}
      onClick={onBackdropClick}
    >
      {open && <PaletteContent onClose={onClose} />}
    </dialog>
  )
}

function PaletteContent({ onClose }: { onClose: () => void }) {
  const locale = useLocale()
  const content = useContent()
  const { palette } = content.site
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const listId = useId()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const commands = useMemo(
    () => buildCommands(locale, content, pathname),
    [locale, content, pathname],
  )
  const results = useMemo(() => filterCommands(commands, query), [commands, query])
  const groups = useMemo(() => {
    const grouped = new Map<string, { command: Command; index: number }[]>()
    results.forEach((command, index) => {
      grouped.set(command.group, [...(grouped.get(command.group) ?? []), { command, index }])
    })
    return [...grouped.entries()]
  }, [results])

  const safeIndex = Math.min(activeIndex, Math.max(results.length - 1, 0))
  const active = results[safeIndex]
  const optionId = (command: Command) => `${listId}-${command.id}`
  const activeId = active ? optionId(active) : undefined

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  function run(command: Command) {
    const { action } = command
    onClose()
    if (action.type === 'navigate') {
      navigate(action.to)
      return
    }
    const link = document.createElement('a')
    link.href = action.href
    if (action.download) link.download = ''
    else if (/^https?:/.test(action.href)) {
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
    }
    link.click()
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (results.length === 0) return
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActiveIndex((safeIndex + 1) % results.length),
      ArrowUp: () => setActiveIndex((safeIndex - 1 + results.length) % results.length),
      Home: () => setActiveIndex(0),
      End: () => setActiveIndex(results.length - 1),
      Enter: () => active && run(active),
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    move()
  }

  return (
    <m.div
      className="palette__panel"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="palette__search">
        <FaMagnifyingGlass {...iconProps} className="icon palette__prompt" />
        <input
          className="palette__input"
          type="text"
          role="combobox"
          aria-label={palette.searchLabel}
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={activeId}
          autoFocus
          autoComplete="off"
          spellCheck={false}
          placeholder={palette.placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
          }}
          onKeyDown={onKeyDown}
        />
        <kbd className="palette__key">Esc</kbd>
      </div>

      <div id={listId} className="palette__list" role="listbox" aria-label={palette.title}>
        {groups.map(([group, items]) => (
          <div key={group} role="group" aria-label={group} className="palette__group">
            <p className="palette__group-label" aria-hidden="true">
              {group}
            </p>
            {items.map(({ command, index }) => {
              const isActive = index === safeIndex
              return (
                <div
                  key={command.id}
                  id={optionId(command)}
                  role="option"
                  aria-selected={isActive}
                  className="palette__option"
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => run(command)}
                >
                  {isActive && (
                    <m.span
                      className="palette__highlight"
                      layoutId="palette-highlight"
                      transition={{ type: 'spring', stiffness: 700, damping: 45 }}
                    />
                  )}
                  <CommandIcon command={command} />
                  <span className="palette__label">{command.label}</span>
                  {/* Caminhos internos (/#projetos) não ajudam; só links externos mostram o destino. */}
                  {command.action.type === 'open' && (
                    <span className="palette__hint" translate="no">
                      {command.hint}
                    </span>
                  )}
                  {isActive && <FaArrowTurnDown {...iconProps} className="icon palette__enter" />}
                </div>
              )
            })}
          </div>
        ))}
      </div>
      <div role="status">
        {results.length === 0 && <p className="palette__empty">{palette.noResults}</p>}
      </div>

      <p className="palette__footer">{palette.instructions}</p>
    </m.div>
  )
}

/** Ícone de cada tipo de destino da busca. */
function CommandIcon({ command }: { command: Command }) {
  const { action } = command
  switch (command.kind) {
    case 'section':
      return <FaHashtag {...iconProps} />
    case 'project':
      return <FaFolder {...iconProps} />
    case 'language':
      return <FaLanguage {...iconProps} />
    case 'email':
      return <FaEnvelope {...iconProps} />
    case 'resume':
      return <FaDownload {...iconProps} />
    case 'link':
      return <LinkIcon url={action.type === 'open' ? action.href : ''} />
  }
}
