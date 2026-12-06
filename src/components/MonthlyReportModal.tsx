import { useGameStore } from '../store/gameStore'
import { ReportBreakdown } from './ReportBreakdown'

export function MonthlyReportModal() {
  const report = useGameStore((s) => s.monthlyReport)
  const dismiss = useGameStore((s) => s.dismissMonthlyReport)
  if (!report) return null

  const feeLines = report.feeLines ?? []
  const expenseLines = report.expenseLines ?? []
  const privatLines = report.privatLines ?? []
  const calcNotes = report.calcNotes ?? []

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="card max-h-[90svh] w-full max-w-md overflow-y-auto border-amber-900/40 p-5">
        <h2 className="font-display text-xl font-bold text-amber-200">
          Monatsabschluss #{report.monthIndex}
        </h2>
        <p className="mt-2 text-sm italic text-emerald-200/75">„{report.satireLine}“</p>
        <p className="mt-1 text-[10px] text-emerald-600">
          Zeilen antippen für die Aufschlüsselung (größte Positionen zuerst).
        </p>

        <div className="mt-4">
          <ReportBreakdown
            title="Beiträge"
            total={report.fee}
            tone="in"
            lines={feeLines}
            prefix="+"
          />
          <ReportBreakdown
            title="Ausgaben"
            total={report.expenses}
            tone="out"
            lines={expenseLines}
            prefix="−"
          />
          <ReportBreakdown
            title="Privat-Abschöpfung"
            total={report.privatSkim}
            tone="privat"
            lines={privatLines}
            prefix="+"
          />
        </div>

        {calcNotes.length > 0 && (
          <ul className="mt-3 space-y-1 text-[10px] text-amber-200/75">
            {calcNotes.map((n) => (
              <li key={n}>· {n}</li>
            ))}
          </ul>
        )}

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
