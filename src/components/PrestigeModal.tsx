import { RATES, UI_COPY, formatEuro } from '../data/gameConfig'
import { useGameStore } from '../store/gameStore'

export function PrestigeModal() {
  const open = useGameStore((s) => s.prestigeOpen)
  const close = useGameStore((s) => s.closePrestige)
  const doPrestige = useGameStore((s) => s.doPrestige)
  const privat = useGameStore((s) => s.privatVermoegen)
  const verdacht = useGameStore((s) => s.verdacht)
  const level = useGameStore((s) => s.finanzhaiLevel)

  if (!open) return null

  const can =
    privat >= RATES.prestigeMinPrivat || verdacht >= 80
  const nextMult = 1 + (level + 1) * RATES.prestigeMultiplierPerLevel

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="card max-w-md w-full border-amber-900/40 p-5">
        <h2 className="font-display text-xl font-bold text-amber-300">{UI_COPY.prestigeTitle}</h2>
        <p className="mt-2 text-sm text-emerald-100/70">{UI_COPY.prestigeBody}</p>
        <ul className="mt-4 space-y-1 text-sm text-emerald-100/80">
          <li>Offshore bleibt: <span className="text-amber-400">{formatEuro(privat)}</span></li>
          <li>Nächstes Finanzhai-Level: {level + 1}</li>
          <li>Permanenter Multiplikator: ×{nextMult.toFixed(2)}</li>
          <li className="text-xs text-emerald-500">
            Voraussetzung: ≥{formatEuro(RATES.prestigeMinPrivat)} Privatvermögen oder ≥80% StA-Verdacht
          </li>
        </ul>
        <div className="mt-5 flex gap-2">
          <button type="button" className="btn btn-ghost flex-1" onClick={() => close()}>
            Noch bleiben
          </button>
          <button
            type="button"
            className="btn btn-gold flex-1"
            disabled={!can}
            onClick={() => doPrestige()}
          >
            Absetzen
          </button>
        </div>
      </div>
    </div>
  )
}
