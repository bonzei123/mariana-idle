import { formatEuro } from '../data/gameConfig'
import { RIVAL_RATES } from '../data/systemsConfig'
import { useGameStore } from '../store/gameStore'

export function RivalEventModal() {
  const ev = useGameStore((s) => s.activeRivalEvent)
  const resolve = useGameStore((s) => s.resolveRivalEvent)
  const kasse = useGameStore((s) => s.vereinKasse)
  if (!ev) return null

  const fightOk = kasse >= RIVAL_RATES.fightCost
  const left = Math.max(0, Math.ceil((ev.endsAt - Date.now()) / 1000))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="card w-full max-w-lg border-rose-900/45 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-rose-400">
              Rivalen-Event
            </div>
            <h2 className="font-display text-xl font-bold text-rose-100">
              {ev.kind === 'spawn' ? 'Neuer Rivale am Horizont' : 'Abwerbung läuft'}
            </h2>
          </div>
          <div className="rounded-lg border border-rose-800 bg-rose-950/50 px-3 py-1 font-display text-lg font-bold text-rose-300">
            {left}s
          </div>
        </div>

        <p className="mt-3 text-sm text-emerald-100/75">
          {ev.kind === 'spawn'
            ? `${ev.rivalName} taucht auf und lächelt zu freundlich in die Mitgliedergruppe.`
            : `${ev.rivalName} will ${ev.pendingLoss ?? '?'} Mitglieder von ${ev.targetName ?? 'einem CSC'} abwerben.`}
        </p>

        <div className="mt-4 flex flex-col gap-2">
          {ev.kind === 'steal' && (
            <button
              type="button"
              className="btn btn-primary w-full text-left text-sm"
              disabled={!fightOk}
              onClick={() => resolve('fight')}
            >
              Gegenhalten (−{formatEuro(RIVAL_RATES.fightCost)} Kasse)
              {!fightOk ? ' · Kasse zu knapp' : ''}
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost w-full text-left text-sm"
            onClick={() => resolve('pr')}
          >
            PR-Nebel: „Wir sind einzigartig“ (−StA leicht, +Vertrauen)
          </button>
          <button
            type="button"
            className="btn btn-ghost w-full text-left text-sm"
            onClick={() => resolve('ignore')}
          >
            {ev.kind === 'spawn'
              ? 'Aussitzen und nicken'
              : `Ignorieren (Verlust von ${ev.pendingLoss ?? 0} Mitgl.)`}
          </button>
        </div>
        <p className="mt-2 text-[10px] text-emerald-600">
          Timeout = Ignorieren. PR kostet nichts außer Würde.
        </p>
      </div>
    </div>
  )
}
