import { UI_COPY, formatEuro, formatGrams } from '../data/gameConfig'
import { useGameStore } from '../store/gameStore'

export function OfflineModal() {
  const report = useGameStore((s) => s.offlineReport)
  const dismiss = useGameStore((s) => s.dismissOffline)
  if (!report) return null

  const hours = report.elapsedMs / 3_600_000
  const fmtDelta = (n: number, money = false) => {
    const sign = n >= 0 ? '+' : ''
    return money ? `${sign}${formatEuro(n)}` : `${sign}${n.toLocaleString('de-DE')}`
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="card max-h-[90svh] w-full max-w-lg overflow-y-auto p-5 shadow-2xl shadow-emerald-950/50">
        <h2 className="font-display text-xl font-bold text-emerald-100">{UI_COPY.offlineTitle}</h2>
        <p className="mt-2 text-sm text-emerald-200/70">{UI_COPY.offlineBody}</p>
        <p className="mt-1 text-xs text-emerald-500">
          Offline: {hours.toFixed(1)} Stunden · {report.monthsSimulated} Spielmonat(e)
        </p>

        <ul className="mt-4 space-y-2 text-sm">
          <li className="flex justify-between border-b border-emerald-900/40 py-1">
            <span>Vereinskasse</span>
            <span className={report.kasseDelta >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
              {fmtDelta(report.kasseDelta, true)}
            </span>
          </li>
          <li className="flex justify-between border-b border-emerald-900/40 py-1">
            <span>Privatvermögen</span>
            <span className="text-amber-400">{fmtDelta(report.privatDelta, true)}</span>
          </li>
          <li className="flex justify-between border-b border-emerald-900/40 py-1">
            <span>Mitglieder (Imperium)</span>
            <span>{fmtDelta(report.membersDelta)}</span>
          </li>
          <li className="flex justify-between border-b border-emerald-900/40 py-1">
            <span>Cannabis</span>
            <span>
              {report.cannabisDelta >= 0 ? '+' : ''}
              {formatGrams(Math.abs(report.cannabisDelta))}
              {report.cannabisDelta < 0 ? ' (netto)' : ''}
            </span>
          </li>
          <li className="flex justify-between border-b border-emerald-900/40 py-1">
            <span>Passiv-Scout Treffer</span>
            <span className="text-sky-300">{report.scoutFinds ?? 0}</span>
          </li>
          <li className="flex justify-between border-b border-emerald-900/40 py-1">
            <span>davon Vorstandskandidaten</span>
            <span className="text-pink-300">{report.scoutKandidaten ?? 0}</span>
          </li>
          {(report.scoutBlocked ?? 0) > 0 && (
            <li className="flex justify-between border-b border-emerald-900/40 py-1">
              <span>Scout blockiert (keine Slots)</span>
              <span className="text-amber-300">{report.scoutBlocked}</span>
            </li>
          )}
        </ul>

        {report.clubDeltas.length > 0 && (
          <div className="mt-4">
            <h3 className="font-display text-sm font-bold text-emerald-200">CSCs</h3>
            <ul className="mt-2 space-y-1 text-xs text-emerald-200/70">
              {[...report.clubDeltas]
                .sort((a, b) => Math.abs(b.membersDelta) - Math.abs(a.membersDelta))
                .slice(0, 8)
                .map((c) => (
                  <li key={c.id} className="flex justify-between">
                    <span className="truncate pr-2">{c.name}</span>
                    <span className={c.membersDelta >= 0 ? 'text-emerald-300' : 'text-rose-300'}>
                      {fmtDelta(c.membersDelta)} Mitgl.
                    </span>
                  </li>
                ))}
            </ul>
            {report.clubDeltas.length > 8 && (
              <p className="mt-1 text-[10px] text-emerald-600">
                …und {report.clubDeltas.length - 8} weitere CSCs
              </p>
            )}
          </div>
        )}

        {report.notes.length > 0 && (
          <ul className="mt-4 list-disc space-y-1 pl-4 text-[11px] text-emerald-500">
            {report.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}

        <button type="button" className="btn btn-primary mt-5 w-full" onClick={() => dismiss()}>
          Zurück ins Geflecht
        </button>
      </div>
    </div>
  )
}
