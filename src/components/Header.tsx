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
import { computeMonthlyForecast } from '../store/monthlyForecast'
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
  const trimmedBuffer = useGameStore((s) => s.trimmedBuffer)
  const vertrauen = useGameStore((s) => s.vertrauen)
  const verdacht = useGameStore((s) => s.verdacht)
  const cscs = useGameStore((s) => s.cscs)
  const staff = useGameStore((s) => s.staff)
  const npcs = useGameStore((s) => s.npcs)
  const rooms = useGameStore((s) => s.rooms)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const claimedMilestones = useGameStore((s) => s.claimedMilestones)
  const finanzhaiLevel = useGameStore((s) => s.finanzhaiLevel)
  const shadyLevel = useGameStore((s) => s.shadyLevel)
  const seasonId = useGameStore((s) => s.seasonId)
  const blackboxMonthsLeft = useGameStore((s) => s.blackboxMonthsLeft)
  const mitglieder = useGameStore((s) => s.mitglieder)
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
  const setTab = useGameStore((s) => s.setTab)
  const [menuOpen, setMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [resetStep, setResetStep] = useState(0)
  const [bilanzOpen, setBilanzOpen] = useState(false)
  const [nowTick, setNowTick] = useState(() => Date.now())
  const menuRef = useRef<HTMLDivElement>(null)
  const bilanzRef = useRef<HTMLDivElement>(null)
  const subtitle = useMemo(() => randomSubtitle(), [])
  const goalPct = Math.min(100, (privatVermoegen / GOAL_PRIVAT) * 100)
  const empire = totalEmpireMembers(cscs)
  const forecast = useMemo(
    () => {
      if (!bilanzOpen) return null
      return computeMonthlyForecast({
        vereinKasse,
        mitglieder,
        verdacht,
        cannabisVorrat,
        trimmedBuffer,
        staff,
        shadyOwned,
        claimedMilestones,
        finanzhaiLevel,
        shadyLevel,
        seasonId,
        blackboxMonthsLeft,
        rooms,
        cscs,
        npcs,
      })
    },
    [
      bilanzOpen,
      vereinKasse,
      mitglieder,
      verdacht,
      cannabisVorrat,
      trimmedBuffer,
      staff,
      shadyOwned,
      claimedMilestones,
      finanzhaiLevel,
      shadyLevel,
      seasonId,
      blackboxMonthsLeft,
      rooms,
      cscs,
      npcs,
    ],
  )
  const saveAgeSec = Math.max(0, Math.floor((nowTick - lastSave) / 1000))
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

  useEffect(() => {
    if (!bilanzOpen) return
    const onDoc = (e: MouseEvent | TouchEvent) => {
      if (!bilanzRef.current?.contains(e.target as Node)) setBilanzOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('touchstart', onDoc)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('touchstart', onDoc)
    }
  }, [bilanzOpen])

  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 5_000)
    return () => clearInterval(id)
  }, [])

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
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <CannabisLeaf size={32} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="font-display text-base font-extrabold leading-tight text-emerald-100 sm:text-lg md:text-xl">
              {UI_COPY.title}
            </div>
            <div className="line-clamp-2 text-xs leading-snug text-emerald-400/70">{subtitle}</div>
            {victoryReached && (
              <div className="text-[10px] font-display font-bold text-amber-400">
                1 Mrd. erreicht
              </div>
            )}
          </div>
        </div>

        <div className="relative shrink-0 self-start" ref={menuRef}>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="btn btn-ghost px-2 py-1.5 text-xs text-amber-200"
              onClick={() => setTab('achievements')}
              title="Pokale"
              aria-label="Pokale"
            >
              🏆
            </button>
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
          </div>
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
            <span className="text-emerald-200/70">Sound-Stings</span>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => setSettings({ soundEnabled: e.target.checked })}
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
        <div ref={bilanzRef} className="relative min-w-0">
          <button
            type="button"
            className="w-full min-w-0 rounded-lg border border-emerald-900/40 bg-[#0a1210] px-2 py-1.5 text-left transition hover:border-emerald-700/60 focus:outline-none focus:ring-1 focus:ring-emerald-600/50"
            onClick={() => setBilanzOpen((o) => !o)}
            aria-expanded={bilanzOpen}
            title="Monatsbilanz tippen"
          >
            <div className="truncate text-[9px] uppercase tracking-wider text-emerald-200/50">
              {UI_COPY.kasseLabel} · Bilanz
            </div>
            <div
              className={`font-display truncate text-sm font-bold ${
                vereinKasse < 0 ? 'text-amber-400' : 'text-emerald-300'
              }`}
            >
              {formatEuro(vereinKasse)}
            </div>
            <div className="mt-0.5 text-[9px] text-emerald-600/80">
              {bilanzOpen ? 'Tippen schließt' : 'Tippen öffnet Schätzung'}
            </div>
          </button>
          {bilanzOpen && forecast && (
            <div className="absolute left-0 top-full z-40 mt-1 w-[min(20rem,calc(100vw-1.5rem))] rounded-lg border border-emerald-800/60 bg-[#07110c] p-3 shadow-xl shadow-black/50">
              <div className="font-display text-xs font-bold text-emerald-100">
                Monatsbilanz (Schätzung)
              </div>
              <p className="mt-0.5 text-[10px] text-emerald-200/55">
                Pro Spielmonat · Scheinverträge = Monatslöhne
              </p>
              <div className="mt-2 max-h-56 space-y-1 overflow-y-auto text-[11px]">
                {forecast.lines.map((line, i) => (
                  <div key={`${line.label}-${i}`} className="flex justify-between gap-2">
                    <span className="truncate text-emerald-200/70">{line.label}</span>
                    <span
                      className={`shrink-0 tabular-nums ${
                        line.side === 'in' ? 'text-emerald-300' : 'text-rose-300/90'
                      }`}
                    >
                      {line.side === 'in' ? '+' : '−'}
                      {formatEuro(line.amount)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-2 border-t border-emerald-900/50 pt-2 text-[11px]">
                <div className="flex justify-between text-emerald-200/80">
                  <span>Einnahmen</span>
                  <span className="text-emerald-300">+{formatEuro(forecast.income)}</span>
                </div>
                <div className="flex justify-between text-emerald-200/80">
                  <span>Ausgaben</span>
                  <span className="text-rose-300">−{formatEuro(forecast.expenses)}</span>
                </div>
                <div className="mt-1 flex justify-between font-display font-bold">
                  <span className="text-emerald-100">Saldo</span>
                  <span className={forecast.net >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                    {forecast.net >= 0 ? '+' : ''}
                    {formatEuro(forecast.net)}
                  </span>
                </div>
                {forecast.note && (
                  <p className="mt-1 text-[10px] text-amber-200/75">{forecast.note}</p>
                )}
              </div>
            </div>
          )}
        </div>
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
      <p className="hidden text-[10px] leading-snug text-emerald-600 sm:block">
        StA senken: Zentrale → PR + StA/Büro-Tricks; Anwalt unter Team. Ab 70+ mehr Krisen · ab
        85 Strafen · bei 100 Razzia.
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
