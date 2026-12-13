import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CornerDownLeft, Search, X } from 'lucide-react'
import { FEATURE_GROUPS, UTILITY_FEATURES, searchFeatures } from './featureCatalog'

/**
 * Keyboard-first launcher for every workspace tool.
 * Opens with Ctrl/Cmd+K or the sidebar button, filters live and routes on Enter.
 */
export default function QuickSwitch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const results = useMemo(() => searchFeatures(query), [query])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20)
    return () => window.clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); onClose() }
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setActive((current) => Math.min(current + 1, results.length - 1))
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setActive((current) => Math.max(current - 1, 0))
      }
      if (event.key === 'Enter' && results[active]) {
        event.preventDefault()
        navigate(results[active].to)
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, results, active, navigate, onClose])

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)
    node?.scrollIntoView({ block: 'nearest' })
  }, [active])

  if (!open) return null

  const run = (to: string) => { navigate(to); onClose() }

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-slate-900/25 p-4 pt-[12vh] backdrop-blur-[3px]"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}
    >
      <div role="dialog" aria-modal="true" aria-label="Quick switch tools" className="glass-panel w-full max-w-xl overflow-hidden rounded-2xl shadow-[0_40px_100px_-30px_rgba(15,23,42,.45)]">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3">
          <Search size={16} className="shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => { setQuery(event.target.value); setActive(0) }}
            placeholder="Jump to a tool…"
            aria-label="Search tools"
            className="h-7 flex-1 border-0 bg-transparent text-[13px] font-medium text-slate-700 outline-none placeholder:text-slate-400"
          />
          <button type="button" onClick={onClose} aria-label="Close quick switch" className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><X size={15} /></button>
        </div>

        <div ref={listRef} className="max-h-[52vh] overflow-y-auto px-2 py-2">
          {results.length === 0 && <p className="px-3 py-8 text-center text-[12px] text-slate-400">No tools match “{query}”.</p>}
          {results.map((feature, index) => (
            <button
              key={feature.id}
              type="button"
              data-index={index}
              onMouseEnter={() => setActive(index)}
              onClick={() => run(feature.to)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition ${index === active ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${index === active ? 'bg-white text-blue-600 shadow-soft' : 'bg-slate-100 text-slate-500'}`}>
                <feature.icon size={15} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-bold">{feature.label}</span>
                <span className="block truncate text-[10.5px] font-medium text-slate-400">{feature.desc}</span>
              </span>
              {index === active
                ? <CornerDownLeft size={13} className="shrink-0 text-blue-500" />
                : <ArrowRight size={13} className="shrink-0 text-slate-300" />}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 bg-slate-50/60 px-4 py-2 text-[10px] font-semibold text-slate-400">
          <span><Kbd>↑</Kbd><Kbd>↓</Kbd> navigate</span>
          <span><Kbd>↵</Kbd> open</span>
          <span><Kbd>Esc</Kbd> close</span>
          <span className="ml-auto">{FEATURE_GROUPS.length} groups · {UTILITY_FEATURES.length} utilities</span>
        </div>
      </div>
    </div>,
    document.body
  )
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="mx-0.5 inline-flex min-w-[16px] items-center justify-center rounded border border-slate-200 bg-white px-1 py-0.5 text-[9px] font-bold text-slate-500">{children}</kbd>
}
