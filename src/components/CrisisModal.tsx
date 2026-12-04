import { CRISES } from '../data/gameConfig'
import { useGameStore } from '../store/gameStore'
import { useEffect, useState } from 'react'

export function CrisisModal() {
  const activeCrisis = useGameStore((s) => s.activeCrisis)
  const resolveCrisis = useGameStore((s) => s.resolveCrisis)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (!activeCrisis) return
    const id = window.setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(id)
  }, [activeCrisis])

  if (!activeCrisis) return null
  const def = CRISES.find((c) => c.id === activeCrisis.id)
  if (!def) return null

  const left = Math.max(0, Math.ceil((activeCrisis.endsAt - now) / 1000))
  const total = def.countdownSec
  const pct = (left / total) * 100

  const kind = def.kind ?? 'crisis'
  const shell =
    kind === 'good'
      ? {
          card: 'border-emerald-800/55',
          eyebrow: 'text-emerald-400',
          title: 'text-emerald-100',
          badge: 'border-emerald-800 bg-emerald-950/50 text-emerald-300',
          label: 'Gute Nachricht',
          bar: '',
        }
      : kind === 'flavor'
        ? {
            card: 'border-amber-800/50',
            eyebrow: 'text-amber-400',
            title: 'text-amber-100',
            badge: 'border-amber-800 bg-amber-950/45 text-amber-300',
            label: 'Stammtisch-Moment',
            bar: 'danger',
          }
        : {
            card: 'border-rose-900/50',
            eyebrow: 'text-rose-400',
            title: 'text-rose-100',
            badge: 'border-rose-800 bg-rose-950/50 text-rose-300',
            label: 'Krisen-Event',
            bar: 'danger',
          }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className={`card max-w-lg w-full p-5 ${shell.card}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className={`text-[10px] uppercase tracking-widest ${shell.eyebrow}`}>
              {shell.label}
            </div>
            <h2 className={`font-display text-xl font-bold ${shell.title}`}>{def.title}</h2>
          </div>
          <div
            className={`rounded-lg border px-3 py-1 font-display text-lg font-bold ${shell.badge}`}
          >
            {left}s
          </div>
        </div>
        <p className="mt-3 text-sm text-emerald-100/75">{def.body}</p>
        <div className="progress-track mt-4">
          <div
            className={`progress-fill ${kind === 'good' ? '' : shell.bar}`}
            style={{
              width: `${pct}%`,
              ...(kind === 'good'
                ? { background: 'linear-gradient(90deg, #059669, #34d399)' }
                : kind === 'flavor'
                  ? { background: 'linear-gradient(90deg, #b45309, #fbbf24)' }
                  : undefined),
            }}
          />
        </div>
        <div className="mt-4 flex flex-col gap-2">
          {def.choices.map((c) => (
            <button
              key={c.id}
              type="button"
              className="btn btn-ghost w-full text-left text-sm"
              onClick={() => resolveCrisis(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
