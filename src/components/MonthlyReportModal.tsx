import { useState } from 'react'
import { formatEuro } from '../data/gameConfig'
import { useGameStore, type MonthlyReportLine } from '../store/gameStore'

function Breakdown({
  title,
  total,
  tone,
  lines,
  prefix,
}: {
  title: string
  total: number
  tone: 'in' | 'out' | 'privat'
  lines: MonthlyReportLine[]
  prefix: '+' | '−'
}) {
  const [open, setOpen] = useState(false)
  const color =
    tone === 'in' ? 'text-emerald-300' : tone === 'out' ? 'text-rose-300' : 'text-amber-400'
  const hasLines = lines.length > 0

  return (
    <div className="border-b border-emerald-900/40">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-2 py-2 text-left text-sm"
        onClick={() => hasLines && setOpen((v) => !v)}
        aria-expanded={open}
        disabled={!hasLines}
      >
        <span className="flex min-w-0 items-center gap-2">
          {hasLines && (
            <span className="font-display text-[10px] text-emerald-500" aria-hidden>
              {open ? '▾' : '▸'}
            </span>
          )}
          <span>{title}</span>
        </span>
        <span className={`shrink-0 tabular-nums ${color}`}>
          {prefix}
          {formatEuro(Math.abs(total))}
        </span>
      </button>
      {open && hasLines && (
        <ul className="mb-2 space-y-1 rounded-lg border border-emerald-900/40 bg-[#07110c] px-2 py-2 text-[11px]">
          {lines.map((line, i) => {
            const neg = line.amount < 0
            const linePrefix = tone === 'out' ? (neg ? '+' : '−') : neg ? '−' : '+'
            return (
              <li key={`${line.label}-${i}`} className="flex justify-between gap-3">
                <span className="min-w-0 truncate text-emerald-200/70">{line.label}</span>
                <span
                  className={`shrink-0 tabular-nums ${
                    tone === 'out'
                      ? neg
                        ? 'text-emerald-400/80'
                        : 'text-rose-300/85'
                      : tone === 'privat'
                        ? 'text-amber-300/85'
                        : 'text-emerald-300/85'
                  }`}
                >
                  {linePrefix}
                  {formatEuro(Math.abs(line.amount))}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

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
          <Breakdown
            title="Beiträge"
            total={report.fee}
            tone="in"
            lines={feeLines}
            prefix="+"
          />
          <Breakdown
            title="Ausgaben"
            total={report.expenses}
            tone="out"
            lines={expenseLines}
            prefix="−"
          />
          <Breakdown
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
