import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ChevronRight, Command, Download, Mail, Search, Settings, ShieldCheck, WifiOff, RefreshCw, X, Menu
} from 'lucide-react'
import Logo from '../components/Logo'
import { ToastStack } from '../components/ui'
import { copyrightLine } from '../lib/siteMeta.js'
import { useApp } from './AppContext'
import { usePwaStatus } from './usePwaStatus'
import { FEATURE_GROUPS, UTILITY_FEATURES, findFeature } from './featureCatalog'
import QuickSwitch from './QuickSwitch'

const utilityByPath = new Map(UTILITY_FEATURES.map((item) => [item.to, item]))

export default function Shell() {
  const { lastSavedAt, storageReady, storageError, saveStatus } = useApp()
  const { isOffline, isInstallable, updateAvailable, install, applyUpdate } = usePwaStatus()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [switcherOpen, setSwitcherOpen] = useState(false)

  const current = useMemo(() => {
    const feature = findFeature(location.pathname)
    if (feature) {
      const group = FEATURE_GROUPS.find((item) => item.items.some((entry) => entry.to === feature.to))
      return { title: feature.label, section: group?.title || 'Workspace' }
    }
    return { title: 'Workspace', section: 'SciVeyra' }
  }, [location.pathname])

  useEffect(() => { setMobileOpen(false) }, [location.pathname])
  useEffect(() => { document.title = `SciVeyra — ${current.title}` }, [current.title])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSwitcherOpen((open) => !open)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const savedLabel = useMemo(() => {
    if (!lastSavedAt) return 'Local-first'
    const seconds = Math.max(0, Math.round((Date.now() - new Date(lastSavedAt).getTime()) / 1000))
    if (seconds < 15) return 'Saved just now'
    if (seconds < 90) return 'Saved recently'
    return 'Saved locally'
  }, [lastSavedAt])

  const statusLabel = saveStatus === 'saving'
    ? 'Saving locally…'
    : saveStatus === 'error'
      ? 'Save failed'
      : saveStatus === 'saved'
        ? 'Saved just now'
        : storageError ? 'Storage fallback' : savedLabel
  const statusTone = saveStatus === 'error' || !!storageError
    ? { badge: 'bg-amber-100 text-amber-600', dot: 'bg-amber-400' }
    : saveStatus === 'saving'
      ? { badge: 'bg-blue-100 text-blue-600', dot: 'bg-blue-400' }
      : { badge: 'bg-emerald-100 text-emerald-600', dot: 'bg-emerald-400' }

  const navLinkClass = (isActive: boolean) => `group relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-semibold transition-all duration-200 ${
    isActive
      ? 'bg-gradient-to-r from-blue-50/95 via-blue-50/80 to-indigo-50/60 text-blue-700 shadow-[inset_0_0_0_1px_rgba(191,219,254,.8),0_6px_16px_-10px_rgba(37,99,235,.5)]'
      : 'text-slate-600 hover:bg-gradient-to-r hover:from-slate-100/80 hover:to-blue-50/50 hover:text-slate-900'
  }`

  const sidebar = <div className="flex h-full flex-col px-3.5 pb-3.5 pt-5">
    <div className="flex items-center justify-between px-1 pb-5">
      <Logo to="/home" />
      <button type="button" className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={18} /></button>
    </div>

    <button
      type="button"
      onClick={() => setSwitcherOpen(true)}
      className="glass-chip mb-4 flex h-9 w-full items-center gap-2 rounded-xl border-slate-200 px-3 text-left text-[11.5px] font-semibold text-slate-500 transition hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-700"
      aria-label="Quick switch tools"
    >
      <Search size={14} className="shrink-0 text-slate-400" />
      <span className="flex-1 truncate">Find a tool…</span>
      <kbd className="hidden items-center gap-0.5 rounded border border-slate-200 bg-white px-1 py-0.5 text-[9px] font-bold text-slate-400 sm:inline-flex"><Command size={8} />K</kbd>
    </button>

    <nav className="flex-1 space-y-4 overflow-y-auto pb-4" aria-label="Workspace navigation">
      {FEATURE_GROUPS.map((group) => <div key={group.id}>
        <div className="flex items-baseline justify-between px-3 pb-2">
          <span className="text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-slate-400">{group.title}</span>
          <span className="hidden text-[9px] font-semibold text-slate-300 xl:inline">{group.hint}</span>
        </div>
        <div className="space-y-0.5">
          {group.items.map((item) => <NavLink key={item.to} to={item.to} className={({ isActive }) => navLinkClass(isActive)}>
            {({ isActive }) => <>
              {isActive && <span className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-blue-600" />}
              <item.icon size={16} className={`shrink-0 transition ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
            </>}
          </NavLink>)}
        </div>
      </div>)}
    </nav>

    <div className="space-y-1 border-t border-slate-100 pt-3">
      {UTILITY_FEATURES.map((item) => <NavLink key={item.to} to={item.to} className={({ isActive }) => navLinkClass(isActive)}>
        {({ isActive }) => <>
          <item.icon size={16} className={`shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
          <span>{item.label}</span>
        </>}
      </NavLink>)}

      <div className="glass-subtle mt-2 rounded-2xl border-slate-200/80 bg-gradient-to-br from-white/80 to-blue-50/50 p-3">
        <div className="flex items-center gap-2">
          <span className={`grid h-7 w-7 place-items-center rounded-lg ${statusTone.badge}`}>
            <ShieldCheck size={14} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11px] font-bold text-slate-700">{statusLabel}</div>
            <div className="truncate text-[9.5px] text-slate-400">{storageReady ? 'IndexedDB · private to this browser' : 'Preparing local storage…'}</div>
          </div>
          <span className={`h-1.5 w-1.5 rounded-full ${statusTone.dot}`} />
        </div>

        {(isOffline || isInstallable || updateAvailable) && <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2">
          {isOffline && <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-slate-600">
            <WifiOff size={11} /> Offline
          </span>}
          {isInstallable && <button type="button" onClick={() => void install()} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-[9px] font-bold text-blue-700 transition hover:bg-blue-100">
            <Download size={11} /> Install
          </button>}
          {updateAvailable && <button type="button" onClick={applyUpdate} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-[9px] font-bold text-blue-700 transition hover:bg-blue-100">
            <RefreshCw size={11} /> Update
          </button>}
        </div>}
      </div>
    </div>
  </div>

  return <div className="min-h-screen bg-white text-slate-800">
    {mobileOpen && <button type="button" className="fixed inset-0 z-30 bg-slate-900/25 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" />}

    <aside className={`glass-panel fixed inset-y-0 left-0 z-40 w-[272px] rounded-none border-y-0 border-l-0 border-r border-slate-200/80 bg-white/80 shadow-none transition-transform duration-300 lg:translate-x-0 ${mobileOpen ? 'translate-x-0 shadow-[0_0_60px_rgba(15,23,42,.15)]' : '-translate-x-full'}`}>{sidebar}</aside>

    <div className="min-w-0 lg:pl-[272px]">
      <header className="glass-subtle sticky top-0 z-20 flex h-16 items-center justify-between gap-3 rounded-none border-x-0 border-t-0 border-slate-200/80 bg-white/80 px-4 md:px-7">
        <div className="flex min-w-0 items-center gap-2.5">
          <button type="button" className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={19} /></button>
          <div className="hidden items-center gap-2 text-[11px] text-slate-400 sm:flex">
            <span className="font-medium">{current.section}</span>
            <ChevronRight size={12} className="text-slate-300" />
            <b className="font-bold text-slate-700">{current.title}</b>
          </div>
          <b className="truncate text-sm font-bold text-slate-700 sm:hidden">{current.title}</b>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSwitcherOpen(true)}
            className="glass-chip inline-flex h-9 items-center gap-2 rounded-xl border-slate-200 px-2.5 text-[11px] font-bold text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
            aria-label="Quick switch tools"
            title="Quick switch tools (Ctrl/Cmd+K)"
          >
            <Search size={15} /> <span className="hidden md:inline">Quick switch</span>
            <kbd className="hidden items-center gap-0.5 rounded border border-slate-200 bg-white px-1 py-0.5 text-[9px] font-bold text-slate-400 lg:inline-flex"><Command size={8} />K</kbd>
          </button>
          <span className="glass-chip hidden items-center gap-2 rounded-full border-slate-200 px-3 py-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-slate-500 xl:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_0_3px_rgba(52,211,153,.18)]" /> Local workspace
          </span>
          <NavLink to="/contact" className="glass-chip inline-flex h-9 w-9 items-center justify-center rounded-xl border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600" aria-label="Contact developer" title="Contact developer">
            <Mail size={16} />
          </NavLink>
          <NavLink to="/settings" className="glass-chip inline-flex h-9 w-9 items-center justify-center rounded-xl border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600" aria-label="Open settings" title="Settings">
            <Settings size={16} />
          </NavLink>
        </div>
      </header>

      <main className="min-h-[calc(100vh-4rem)] bg-transparent">
        <div className="mx-auto w-full max-w-[1560px] px-4 py-6 md:px-7 md:py-8">
          <Outlet />
        </div>
      </main>

      <footer className="border-t border-slate-200/70 bg-white/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1560px] flex-col items-center justify-between gap-2 px-4 py-4 text-[10.5px] text-slate-400 sm:flex-row md:px-7">
          <p className="font-semibold text-slate-500">{copyrightLine()}</p>
          <div className="flex flex-wrap items-center justify-center gap-4 font-bold">
            <NavLink to="/toolkit" className="transition hover:text-blue-600">Toolkit</NavLink>
            <NavLink to="/contact" className="transition hover:text-blue-600">Contact</NavLink>
            <NavLink to="/settings" className="transition hover:text-blue-600">Privacy & backup</NavLink>
          </div>
        </div>
      </footer>
    </div>
    <ToastStack />
    <QuickSwitch open={switcherOpen} onClose={() => setSwitcherOpen(false)} />
  </div>
}
