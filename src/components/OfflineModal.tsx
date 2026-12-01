import { UI_COPY, formatEuro, formatGrams } from '../data/gameConfig'
import { useGameStore } from '../store/gameStore'

export function OfflineModal() {
  const report = useGameStore((s) => s.offlineReport)
  const dismiss = useGameStore((s) => s.dismissOffline)
  if (!report) return null

  const hours = report.elapsedMs / 3_600_000

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="card max-w-md w-full p-5 shadow-2xl shadow-emerald-950/50">
        <h2 className="font-display text-xl font-bold text-emerald-100">{UI_COPY.offlineTitle}</h2>
        <p className="mt-2 text-sm text-emerald-200/70">{UI_COPY.offlineBody}</p>
        <p className="mt-1 text-xs text-emerald-500">Offline: {hours.toFixed(1)} Stunden</p>
        <ul className="mt-4 space-y-2 text-sm">
          <li className="flex justify-between border-b border-emerald-900/40 py-1">
            <span>Vereinskasse</span>
            <span className="text-emerald-300">+{formatEuro(report.kasseGain)}</span>
          </li>
          <li className="flex justify-between border-b border-emerald-900/40 py-1">
            <span>Privatvermögen</span>
            <span className="text-amber-400">+{formatEuro(report.privatGain)}</span>
          </li>
          <li className="flex justify-between border-b border-emerald-900/40 py-1">
            <span>Mitglieder</span>
            <span>+{report.membersGain}</span>
          </li>
          <li className="flex justify-between py-1">
            <span>Cannabis</span>
            <span>+{formatGrams(report.cannabisGain)}</span>
          </li>
        </ul>
        <button type="button" className="btn btn-primary mt-5 w-full" onClick={() => dismiss()}>
          Zurück ins Geflecht
        </button>
      </div>
    </div>
  )
}
