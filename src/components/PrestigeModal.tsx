import { useState } from 'react'
import { RATES, UI_COPY, formatEuro } from '../data/gameConfig'
import { useGameStore, type PrestigeBoost } from '../store/gameStore'

const BOOSTS: { id: PrestigeBoost; title: string; body: string }[] = [
  {
    id: 'scout',
    title: 'Scout-Boost',
    body: 'Manuell-Scout sofort freigeschaltet – schneller zum Vorstandskandidaten.',
  },
  {
    id: 'grow',
    title: 'Grow-Boost',
    body: 'Keller offen + 80 g Rohvorrat. Pipeline startet nicht bei Null.',
  },
  {
    id: 'pr',
    title: 'PR-Boost',
    body: 'Barometer 55, Vertrauen hoch, StA niedrig – ruhiger Neustart.',
  },
]

export function PrestigeModal() {
  const open = useGameStore((s) => s.prestigeOpen)
  const close = useGameStore((s) => s.closePrestige)
  const doPrestige = useGameStore((s) => s.doPrestige)
  const privat = useGameStore((s) => s.privatVermoegen)
  const verdacht = useGameStore((s) => s.verdacht)
  const level = useGameStore((s) => s.finanzhaiLevel)
  const [boost, setBoost] = useState<PrestigeBoost>('scout')

  if (!open) return null

  const can = privat >= RATES.prestigeMinPrivat || verdacht >= 80
  const nextMult = 1 + (level + 1) * RATES.prestigeMultiplierPerLevel

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="card max-w-md w-full border-amber-900/40 p-5">
        <h2 className="font-display text-xl font-bold text-amber-300">{UI_COPY.prestigeTitle}</h2>
        <p className="mt-2 text-sm text-emerald-100/70">{UI_COPY.prestigeBody}</p>
        <ul className="mt-4 space-y-1 text-sm text-emerald-100/80">
          <li>
            Offshore bleibt: <span className="text-amber-400">{formatEuro(privat)}</span>
          </li>
          <li>Nächstes Finanzhai-Level: {level + 1}</li>
          <li>Permanenter Multiplikator: ×{nextMult.toFixed(2)}</li>
          <li className="text-xs text-emerald-500">
            Voraussetzung: ≥{formatEuro(RATES.prestigeMinPrivat)} Privatvermögen oder ≥80% StA-Verdacht
          </li>
        </ul>

        <div className="mt-4 space-y-2">
          <div className="text-[10px] uppercase tracking-widest text-amber-400/80">
            Start-Boost wählen
          </div>
          {BOOSTS.map((b) => (
            <button
              key={b.id}
              type="button"
              className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition ${
                boost === b.id
                  ? 'border-amber-600/70 bg-amber-950/40 text-amber-100'
                  : 'border-emerald-900/50 bg-[#0a1210] text-emerald-200/75'
              }`}
              onClick={() => setBoost(b.id)}
            >
              <div className="font-display font-bold">{b.title}</div>
              <p className="mt-0.5 opacity-80">{b.body}</p>
            </button>
          ))}
        </div>

        <div className="mt-5 flex gap-2">
          <button type="button" className="btn btn-ghost flex-1" onClick={() => close()}>
            Noch bleiben
          </button>
          <button
            type="button"
            className="btn btn-gold flex-1"
            disabled={!can}
            onClick={() => doPrestige(boost)}
          >
            Absetzen
          </button>
        </div>
      </div>
    </div>
  )
}
