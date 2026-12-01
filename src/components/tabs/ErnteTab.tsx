import { RATES, formatGrams } from '../../data/gameConfig'
import { useGameStore } from '../../store/gameStore'
import { totalEmpireMembers } from '../../store/vereinLogic'

export function ErnteTab() {
  const cannabisVorrat = useGameStore((s) => s.cannabisVorrat)
  const trimmedBuffer = useGameStore((s) => s.trimmedBuffer)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const cscs = useGameStore((s) => s.cscs)
  const npcs = useGameStore((s) => s.npcs)
  const vereinKasse = useGameStore((s) => s.vereinKasse)

  const ernteNpcs = npcs.filter((n) => n.role === 'ernte')
  const ausgabeNpcs = npcs.filter((n) => n.role === 'ausgabe')

  const ernteStat =
    ernteNpcs.reduce((a, n) => a + (n.koerperlich * 0.6 + n.geistig * 0.4), 0) /
    Math.max(1, ernteNpcs.length)
  const ausgabeStat =
    ausgabeNpcs.reduce((a, n) => a + n.geistig, 0) / Math.max(1, ausgabeNpcs.length)

  const trimCap =
    RATES.trimCapacityBase +
    ernteNpcs.length * RATES.trimCapacityBase * 0.1 * (0.5 + ernteStat / 200)
  const distCap =
    RATES.distributionCapacityBase +
    ausgabeNpcs.length * RATES.distributionCapacityBase * 0.12 * (0.4 + ausgabeStat / 150)
  const demand = totalEmpireMembers(mitglieder, cscs) * 0.5
  const coverage = demand > 0 ? Math.min(100, (distCap / demand) * 100) : 100

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">Ernte & „Ausgabe“</h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Personal kommt aus dem Mitglieder-Scout (Personal-Tab). Hier siehst du, wer auf Ernte/Ausgabe
          sitzt und wie eng die Kapazität ist.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric label="Roh-Vorrat" value={formatGrams(cannabisVorrat)} />
        <Metric label="Getrimmt (Puffer)" value={formatGrams(trimmedBuffer)} />
        <Metric label="Vereinskasse" value={`${vereinKasse.toFixed(0)} €`} />
      </div>

      <div className="card p-4">
        <h3 className="font-display font-bold text-emerald-100">Trimm-Station</h3>
        <p className="mt-1 text-xs text-emerald-200/50">
          Kapazität: {trimCap.toFixed(0)} g/Monat · {ernteNpcs.length} Ernter (NPC)
          {ernteNpcs.length > 0 ? ` · Ø-Fit ${ernteStat.toFixed(0)}` : ''}
        </p>
        {ernteNpcs.length === 0 ? (
          <p className="mt-2 text-xs text-amber-300/80">
            Niemand zugewiesen. Im Personal-Tab NPCs auf „Ernte / Trimm“ setzen.
          </p>
        ) : (
          <ul className="mt-2 space-y-1 text-xs text-emerald-200/70">
            {ernteNpcs.map((n) => (
              <li key={n.id}>
                {n.name} · K{n.koerperlich} / G{n.geistig}
              </li>
            ))}
          </ul>
        )}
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
          Ausgabekapazität: {distCap.toFixed(0)} g/Monat · {ausgabeNpcs.length} Ausgabehelfer (NPC) ·
          Bedarf ~{demand.toFixed(0)} g/Monat
        </p>
        {ausgabeNpcs.length === 0 ? (
          <p className="mt-2 text-xs text-amber-300/80">
            Niemand an der Ausgabe. Im Personal-Tab NPCs auf „Ausgabe“ setzen (Geistig wichtig).
          </p>
        ) : (
          <ul className="mt-2 space-y-1 text-xs text-emerald-200/70">
            {ausgabeNpcs.map((n) => (
              <li key={n.id}>
                {n.name} · Geistig {n.geistig}
              </li>
            ))}
          </ul>
        )}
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
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-3">
      <div className="text-[10px] uppercase tracking-wider text-emerald-500">{label}</div>
      <div className="font-display text-xl font-bold text-emerald-200">{value}</div>
    </div>
  )
}
