import { formatEuro } from '../data/gameConfig'
import { useGameStore } from '../store/gameStore'

export function MonthlyReportModal() {
  const report = useGameStore((s) => s.monthlyReport)
  const dismiss = useGameStore((s) => s.dismissMonthlyReport)
  if (!report) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="card max-h-[90svh] w-full max-w-md overflow-y-auto border-amber-900/40 p-5">
        <h2 className="font-display text-xl font-bold text-amber-200">
          Monatsabschluss #{report.monthIndex}
        </h2>
        <p className="mt-2 text-sm italic text-emerald-200/75">„{report.satireLine}“</p>

        <ul className="mt-4 space-y-2 text-sm">
          <li className="flex justify-between border-b border-emerald-900/40 py-1">
            <span>Beiträge</span>
            <span className="text-emerald-300">+{formatEuro(report.fee)}</span>
          </li>
          <li className="flex justify-between border-b border-emerald-900/40 py-1">
            <span>Ausgaben</span>
            <span className="text-rose-300">−{formatEuro(report.expenses)}</span>
          </li>
          <li className="flex justify-between border-b border-emerald-900/40 py-1">
            <span>Privat-Abschöpfung</span>
            <span className="text-amber-400">+{formatEuro(report.privatSkim)}</span>
          </li>
        </ul>

        {report.highlights.length > 0 && (
          <ul className="mt-4 list-disc space-y-1 pl-4 text-[11px] text-emerald-400/85">
            {report.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        )}

        <button type="button" className="btn btn-primary mt-5 w-full" onClick={() => dismiss()}>
          Abheften
        </button>
      </div>
    </div>
  )
}
