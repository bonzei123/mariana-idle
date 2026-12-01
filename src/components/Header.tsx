import {
  GOAL_PRIVAT,
  MAX_CSC,
  MAX_ZWEIGVEREINE,
  UI_COPY,
  formatEuro,
  formatGrams,
} from '../data/gameConfig'
import { useGameStore } from '../store/gameStore'
import { CannabisLeaf } from './CannabisIcons'

function Meter({
  label,
  value,
  kind,
}: {
  label: string
  value: number
  kind: 'trust' | 'heat'
}) {
  const fill =
    kind === 'trust'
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
    <div className="min-w-[120px] flex-1">
      <div className="mb-1 flex justify-between text-[10px] uppercase tracking-wider text-emerald-200/60">
        <span>{label}</span>
        <span>{value.toFixed(0)}%</span>
      </div>
      <div className="progress-track">
        <div className={fill} style={{ width: `${Math.min(100, value)}%` }} />
      </div>
    </div>
  )
}

export function Header() {
  const mitglieder = useGameStore((s) => s.mitglieder)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const cannabisVorrat = useGameStore((s) => s.cannabisVorrat)
  const vertrauen = useGameStore((s) => s.vertrauen)
  const verdacht = useGameStore((s) => s.verdacht)
  const zweigvereine = useGameStore((s) => s.zweigvereine)
  const cscs = useGameStore((s) => s.cscs)
  const finanzhaiLevel = useGameStore((s) => s.finanzhaiLevel)
  const victoryReached = useGameStore((s) => s.victoryReached)
  const openPrestige = useGameStore((s) => s.openPrestige)
  const save = useGameStore((s) => s.save)
  const exportSave = useGameStore((s) => s.exportSave)
  const importSave = useGameStore((s) => s.importSave)
  const goalPct = Math.min(100, (privatVermoegen / GOAL_PRIVAT) * 100)

  const onExport = () => {
    const data = exportSave()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mariana-csc-save-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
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
    }
    input.click()
  }

  return (
    <header className="card flex flex-col gap-3 p-3 md:flex-row md:items-center md:gap-4 md:p-4">
      <div className="flex items-center gap-3 shrink-0">
        <CannabisLeaf size={36} />
        <div>
          <div className="font-display text-lg font-extrabold leading-tight text-emerald-100 md:text-xl">
            {UI_COPY.title}
          </div>
          <div className="text-xs text-emerald-400/70">{UI_COPY.subtitle}</div>
          {victoryReached && (
            <div className="text-[10px] font-display font-bold text-amber-400">1 Mrd. erreicht</div>
          )}
        </div>
      </div>

      <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <Stat
          label="Zweig / CSC"
          value={`${zweigvereine.length}/${MAX_ZWEIGVEREINE} · ${cscs.length}/${MAX_CSC}`}
        />
        <Stat label="Mitglieder" value={mitglieder.toLocaleString('de-DE')} accent="emerald" />
        <Stat label={UI_COPY.kasseLabel} value={formatEuro(vereinKasse)} accent="emerald" />
        <Stat label={UI_COPY.privatLabel} value={formatEuro(privatVermoegen)} accent="gold" />
        <Stat label={UI_COPY.vorratLabel} value={formatGrams(cannabisVorrat)} />
        <Stat
          label={UI_COPY.goalLabel}
          value={`${goalPct.toFixed(1)}% / 1 Mrd`}
          accent="gold"
        />
        {finanzhaiLevel > 0 && (
          <Stat label="Finanzhai" value={`Lv. ${finanzhaiLevel}`} accent="gold" />
        )}
      </div>

      <div className="flex w-full flex-col gap-2 md:w-56 lg:w-64">
        <Meter label={UI_COPY.vertrauenLabel} value={vertrauen} kind="trust" />
        <Meter label={UI_COPY.verdachtLabel} value={verdacht} kind="heat" />
        <div>
          <div className="mb-1 flex justify-between text-[10px] uppercase tracking-wider text-amber-200/60">
            <span>Ziel 1 Mrd</span>
            <span>{goalPct.toFixed(0)}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill warn" style={{ width: `${goalPct}%` }} />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 shrink-0">
        <button type="button" className="btn btn-ghost text-xs" onClick={() => save()}>
          Speichern
        </button>
        <button type="button" className="btn btn-ghost text-xs" onClick={onExport}>
          Export
        </button>
        <button type="button" className="btn btn-ghost text-xs" onClick={onImport}>
          Import
        </button>
        <button type="button" className="btn btn-gold text-xs" onClick={() => openPrestige()}>
          Absetzen
        </button>
      </div>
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
    accent === 'gold' ? 'text-amber-400' : accent === 'emerald' ? 'text-emerald-300' : 'text-emerald-100'
  return (
    <div className="rounded-lg border border-emerald-900/40 bg-[#0a1210] px-2 py-1.5">
      <div className="text-[9px] uppercase tracking-wider text-emerald-200/50">{label}</div>
      <div className={`font-display text-sm font-bold truncate ${color}`}>{value}</div>
    </div>
  )
}
