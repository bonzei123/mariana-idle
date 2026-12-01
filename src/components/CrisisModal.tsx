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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="card max-w-lg w-full border-rose-900/50 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-rose-400">Krisen-Event</div>
            <h2 className="font-display text-xl font-bold text-rose-100">{def.title}</h2>
          </div>
          <div className="rounded-lg border border-rose-800 bg-rose-950/50 px-3 py-1 font-display text-lg font-bold text-rose-300">
            {left}s
          </div>
        </div>
        <p className="mt-3 text-sm text-emerald-100/75">{def.body}</p>
        <div className="progress-track mt-4">
          <div className="progress-fill danger" style={{ width: `${pct}%` }} />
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
