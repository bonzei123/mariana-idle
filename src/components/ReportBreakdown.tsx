import { useState } from 'react'
import { formatEuro } from '../data/gameConfig'
import type { MonthlyReportLine } from '../store/gameStore'

export function ReportBreakdown({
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
