import { RATES, formatGrams } from '../../data/gameConfig'
import { useGameStore } from '../../store/gameStore'

export function ErnteTab() {
  const cannabisVorrat = useGameStore((s) => s.cannabisVorrat)
  const trimmedBuffer = useGameStore((s) => s.trimmedBuffer)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const staff = useGameStore((s) => s.staff)
  const vereinKasse = useGameStore((s) => s.vereinKasse)

  const trimCap = RATES.trimCapacityBase + staff.ernter * RATES.trimCapacityBase * 0.12
  const distCap = RATES.distributionCapacityBase + staff.ausgabe * RATES.distributionCapacityBase * 0.1
  const demand = mitglieder * 0.5
  const coverage = demand > 0 ? Math.min(100, (distCap / demand) * 100) : 100

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">Ernte & „Ausgabe“</h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Alibi-Betrieb mit künstlich knapper Kapazität. Behörden-Verzögerung sei Dank bleiben ~95 % der
          Beiträge in der Vereinskasse liegen – bereit fürs Firmengeflecht.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric label="Roh-Vorrat" value={formatGrams(cannabisVorrat)} />
        <Metric label="Getrimmt (Puffer)" value={formatGrams(trimmedBuffer)} />
        <Metric label="Vereinskasse" value={`${vereinKasse.toFixed(0)} €`} gold={false} />
      </div>

      <div className="card p-4">
        <h3 className="font-display font-bold text-emerald-100">Trimm-Station</h3>
        <p className="mt-1 text-xs text-emerald-200/50">
          Kapazität: {trimCap.toFixed(0)} g/Monat ({staff.ernter} Ernter)
        </p>
        <div className="progress-track mt-3">
          <div
            className="progress-fill"
            style={{ width: `${Math.min(100, (trimmedBuffer / Math.max(1, trimCap)) * 100)}%` }}
          />
        </div>
      </div>

      <div className="card p-4">
        <h3 className="font-display font-bold text-emerald-100">Ausgabestelle</h3>
        <p className="mt-1 text-xs text-emerald-200/50">
          Behörden-Verzögerung aktiv. Ausgabekapazität: {distCap.toFixed(0)} g/Monat · Bedarf ~{demand.toFixed(0)}{' '}
          g/Monat
        </p>
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-[10px] text-emerald-500">
            <span>Versorgungsgrad (bewusst eng)</span>
            <span>{coverage.toFixed(0)}%</span>
          </div>
          <div className="progress-track">
            <div
              className={coverage < 40 ? 'progress-fill warn' : 'progress-fill'}
              style={{ width: `${coverage}%` }}
            />
          </div>
        </div>
        <div className="mt-4 rounded-lg border border-amber-900/40 bg-amber-950/20 p-3 text-xs text-amber-200/80">
          Satire-Hinweis: Je knapper die Ausgabe, desto mehr Geld bleibt „gemeinützig“ in der Kasse –
          und desto interessanter werden Beraterverträge.
        </div>
      </div>
    </div>
  )
}

function Metric({ label, value, gold }: { label: string; value: string; gold?: boolean }) {
  return (
    <div className="card p-3">
      <div className="text-[10px] uppercase tracking-wider text-emerald-500">{label}</div>
      <div className={`font-display text-xl font-bold ${gold ? 'text-amber-400' : 'text-emerald-200'}`}>
        {value}
      </div>
    </div>
  )
}
