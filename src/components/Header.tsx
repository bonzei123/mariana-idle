import { useEffect, useMemo, useRef, useState } from 'react'
import {
  GOAL_PRIVAT,
  MAX_VEREINE,
  UI_COPY,
  formatEuro,
  formatGrams,
  randomSubtitle,
} from '../data/gameConfig'
import { useGameStore } from '../store/gameStore'
import { totalEmpireMembers } from '../store/vereinLogic'
import { CannabisLeaf } from './CannabisIcons'

function Meter({
  label,
  value,
  kind,
}: {
  label: string
  value: number
  kind: 'trust' | 'heat' | 'goal'
}) {
  const fill =
    kind === 'goal'
      ? 'progress-fill warn'
      : kind === 'trust'
        ? value > 50
          ? 'progress-fill'
          : value > 25
            ? 'progress-fill warn'
            : 'progress-fill danger'
        : value > 70
          ? 'progress-fill danger'
          : value > 40
            ? 'progress-fill warn'
            : 'progress-fill'
  return (
    <div className="min-w-0">
      <div className="mb-1 flex justify-between gap-2 text-[10px] uppercase tracking-wider text-emerald-200/60">
        <span className="truncate">{label}</span>
        <span className="shrink-0">{value.toFixed(0)}%</span>
      </div>
      <div className="progress-track">
        <div className={fill} style={{ width: `${Math.min(100, value)}%` }} />
      </div>
    </div>
  )
}

export function Header() {
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const cannabisVorrat = useGameStore((s) => s.cannabisVorrat)
  const vertrauen = useGameStore((s) => s.vertrauen)
  const verdacht = useGameStore((s) => s.verdacht)
  const cscs = useGameStore((s) => s.cscs)
  const finanzhaiLevel = useGameStore((s) => s.finanzhaiLevel)
  const victoryReached = useGameStore((s) => s.victoryReached)
  const openPrestige = useGameStore((s) => s.openPrestige)
  const save = useGameStore((s) => s.save)
  const exportSave = useGameStore((s) => s.exportSave)
  const importSave = useGameStore((s) => s.importSave)
  const resetHard = useGameStore((s) => s.resetHard)
  const chargeQuality = useGameStore((s) => s.chargeQuality)
  const lastSave = useGameStore((s) => s.lastSave)
  const settings = useGameStore((s) => s.settings)
  const setSettings = useGameStore((s) => s.setSettings)
  const openShare = useGameStore((s) => s.openShare)
  const [menuOpen, setMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [resetStep, setResetStep] = useState(0)
  const menuRef = useRef<HTMLDivElement>(null)
  const subtitle = useMemo(() => randomSubtitle(), [])
  const goalPct = Math.min(100, (privatVermoegen / GOAL_PRIVAT) * 100)
  const empire = totalEmpireMembers(cscs)
  const saveAgeSec = Math.max(0, Math.floor((Date.now() - lastSave) / 1000))
  const saveLabel =
    saveAgeSec < 5
      ? 'gerade eben'
      : saveAgeSec < 60
        ? `vor ${saveAgeSec}s`
        : `vor ${Math.floor(saveAgeSec / 60)} Min`

  useEffect(() => {
    if (!menuOpen) return
    const onDoc = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setMenuOpen(false)
        setResetStep(0)
      }
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [menuOpen])

  const onExport = () => {
    const data = exportSave()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mariana-csc-save-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
    setMenuOpen(false)
  }

  const onImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json,.json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      const text = await file.text()
      importSave(text)
      setMenuOpen(false)
    }
    input.click()
  }

  const onResetClick = () => {
    if (resetStep === 0) {
      setResetStep(1)
      return
    }
    if (resetStep === 1) {
      setResetStep(2)
      return
    }
    resetHard()
    setResetStep(0)
    setMenuOpen(false)
  }

  return (
    <header className="card shrink-0 space-y-3 p-3 md:p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <CannabisLeaf size={32} />
          <div className="min-w-0">
            <div className="font-display text-base font-extrabold leading-tight text-emerald-100 sm:text-lg md:text-xl">
              {UI_COPY.title}
            </div>
            <div className="text-xs text-emerald-400/70">{subtitle}</div>
            {victoryReached && (
              <div className="text-[10px] font-display font-bold text-amber-400">
                1 Mrd. erreicht
              </div>
            )}
          </div>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            className="btn btn-primary text-xs"
            onClick={() => {
              setMenuOpen((v) => !v)
              setResetStep(0)
            }}
            aria-expanded={menuOpen}
          >
            Menü {menuOpen ? '▴' : '▾'}
          </button>
          {menuOpen && (
            <div className="absolute right-0 z-50 mt-1 w-56 overflow-hidden rounded-lg border border-emerald-800/70 bg-[#0a1210] shadow-xl">
              <button
                type="button"
                className="block w-full px-3 py-2 text-left text-xs text-emerald-100 hover:bg-emerald-950/80"
                onClick={() => {
                  save()
                  setMenuOpen(false)
                }}
                title={`Zuletzt gespeichert ${saveLabel}`}
              >
                Speichern
              </button>
              <button
                type="button"
                className="block w-full px-3 py-2 text-left text-xs text-emerald-100 hover:bg-emerald-950/80"
                onClick={onExport}
              >
                Export
              </button>
              <button
                type="button"
                className="block w-full px-3 py-2 text-left text-xs text-emerald-100 hover:bg-emerald-950/80"
                onClick={onImport}
              >
                Import
              </button>
              <button
                type="button"
                className="block w-full px-3 py-2 text-left text-xs text-emerald-100 hover:bg-emerald-950/80"
                onClick={() => {
                  setSettingsOpen((v) => !v)
                  setMenuOpen(false)
                }}
              >
                Optionen…
              </button>
              <button
                type="button"
                className="block w-full px-3 py-2 text-left text-xs text-emerald-100 hover:bg-emerald-950/80"
                onClick={() => {
                  openShare()
                  setMenuOpen(false)
                }}
              >
                Share-Seite…
              </button>
              <button
                type="button"
                className="block w-full px-3 py-2 text-left text-xs text-amber-200 hover:bg-emerald-950/80"
                onClick={() => {
                  openPrestige()
                  setMenuOpen(false)
                }}
              >
                Absetzen (Prestige)
              </button>
              <div className="border-t border-emerald-900/60" />
              <button
                type="button"
                className={`block w-full px-3 py-2 text-left text-xs hover:bg-rose-950/50 ${
                  resetStep > 0 ? 'bg-rose-950/40 text-rose-100' : 'text-rose-300'
                }`}
                onClick={onResetClick}
              >
                {resetStep === 0 && 'Komplett-Reset…'}
                {resetStep === 1 && 'Wirklich alles löschen? Nochmal tippen'}
                {resetStep === 2 && 'LETZTE WARNUNG – Reset ausführen'}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-emerald-600">
        <span>Autosave · zuletzt {saveLabel}</span>
        {settings.reducedMotion && <span>Bewegung reduziert</span>}
        {settings.tickSpeed !== 1 && <span>Tick ×{settings.tickSpeed}</span>}
      </div>

      {settingsOpen && (
        <div className="rounded-lg border border-emerald-900/50 bg-[#0a1210] p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="font-display font-bold text-emerald-100">Optionen</div>
            <button
              type="button"
              className="btn btn-ghost text-[10px]"
              onClick={() => setSettingsOpen(false)}
            >
              Schließen
            </button>
          </div>
          <label className="mt-2 flex items-center justify-between gap-3">
            <span className="text-emerald-200/70">Weniger Animationen</span>
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(e) => setSettings({ reducedMotion: e.target.checked })}
            />
          </label>
          <label className="mt-2 flex items-center justify-between gap-3">
            <span className="text-emerald-200/70">Tick-Tempo</span>
            <select
              className="rounded border border-emerald-800 bg-[#070d0a] px-2 py-1 text-emerald-100"
              value={settings.tickSpeed}
              onChange={(e) => setSettings({ tickSpeed: Number(e.target.value) })}
            >
              <option value={0.75}>0.75×</option>
              <option value={1}>1×</option>
              <option value={1.5}>1.5×</option>
              <option value={2}>2×</option>
            </select>
          </label>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        <Stat label="Vereine" value={`${cscs.length}/${MAX_VEREINE}`} />
        <Stat
          label="Mitglieder Imperium"
          value={empire.toLocaleString('de-DE')}
          accent="emerald"
        />
        <Stat
          label={UI_COPY.kasseLabel}
          value={formatEuro(vereinKasse)}
          accent={vereinKasse < 0 ? 'gold' : 'emerald'}
        />
        <Stat label={UI_COPY.privatLabel} value={formatEuro(privatVermoegen)} accent="gold" />
        <Stat
          label={`${UI_COPY.vorratLabel} · Q${chargeQuality.toFixed(0)}`}
          value={formatGrams(cannabisVorrat)}
        />
        <Stat
          label={finanzhaiLevel > 0 ? `Ziel · Hai ${finanzhaiLevel}` : UI_COPY.goalLabel}
          value={`${goalPct.toFixed(1)}%`}
          accent="gold"
        />
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Meter label={UI_COPY.vertrauenLabel} value={vertrauen} kind="trust" />
        <Meter label={UI_COPY.verdachtLabel} value={verdacht} kind="heat" />
        <Meter label="Ziel 1 Mrd" value={goalPct} kind="goal" />
      </div>
      <p className="text-[10px] leading-snug text-emerald-600">
        StA senken: PR (Gesamtverein-Tab), Anwalt/Verteidiger, Akten schreddern, Schweigegeld,
        Schein-Audit. Ab 70+ mehr Krisen · ab 85 Strafen · bei 100 Razzia.
      </p>
    </header>
  )
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string
  value: string
  accent?: 'emerald' | 'gold'
}) {
  const color =
    accent === 'gold'
      ? 'text-amber-400'
      : accent === 'emerald'
        ? 'text-emerald-300'
        : 'text-emerald-100'
  return (
    <div className="min-w-0 rounded-lg border border-emerald-900/40 bg-[#0a1210] px-2 py-1.5">
      <div className="truncate text-[9px] uppercase tracking-wider text-emerald-200/50">
        {label}
      </div>
      <div className={`font-display truncate text-sm font-bold ${color}`}>{value}</div>
    </div>
  )
}
