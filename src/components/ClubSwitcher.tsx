import { clubCanOperate } from '../store/vereinLogic'
import { useGameStore } from '../store/gameStore'

export function ClubSwitcher() {
  const cscs = useGameStore((s) => s.cscs)
  const activeCscId = useGameStore((s) => s.activeCscId)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const setActiveCsc = useGameStore((s) => s.setActiveCsc)

  if (cscs.length <= 1) return null

  return (
    <div className="card shrink-0 p-2">
      <div className="mb-1.5 px-1 text-[10px] uppercase tracking-wider text-emerald-500/70">
        Aktiver Verein
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-0.5">
        {cscs.map((c) => {
          const active = c.id === activeCscId
          const locked = !clubCanOperate(c)
          const members = c.isHq ? mitglieder : c.members
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCsc(c.id)}
              className={`min-w-[7.5rem] shrink-0 rounded-lg border px-2.5 py-2 text-left transition ${
                active
                  ? 'border-emerald-600 bg-emerald-900/50 text-emerald-100'
                  : locked
                    ? 'border-amber-900/50 bg-amber-950/20 text-amber-200/80'
                    : 'border-emerald-900/40 bg-[#0a1210] text-emerald-200/70 hover:border-emerald-700'
              }`}
            >
              <div className="font-display truncate text-xs font-bold">{c.name}</div>
              <div className="mt-0.5 text-[10px] opacity-70">
                {c.isHq ? 'HQ · du' : locked ? 'Vorstand fehlt' : c.manager === 'ki' ? 'KI' : 'Vorstand'}
                {' · '}
                {members.toLocaleString('de-DE')} Mitgl.
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
