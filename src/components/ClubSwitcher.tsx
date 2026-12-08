import { useMemo, useState } from 'react'
import { clubCanOperate } from '../store/vereinLogic'
import { useGameStore } from '../store/gameStore'

const CHIP_THRESHOLD = 12

/** Übersicht / Fokus für Zuweisungen – Akquise ist zufällig, nicht fokusgebunden. */
export function ClubSwitcher() {
  const cscs = useGameStore((s) => s.cscs)
  const activeCscId = useGameStore((s) => s.activeCscId)
  const setActiveCsc = useGameStore((s) => s.setActiveCsc)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return cscs
    return cscs.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.cityId.toLowerCase().includes(q),
    )
  }, [cscs, query])

  if (cscs.length <= 1) return null

  const compact = cscs.length > CHIP_THRESHOLD
  const selectOptions = compact ? filtered : cscs
  const activeInList = selectOptions.some((c) => c.id === activeCscId)

  return (
    <div className="card shrink-0 p-2">
      <div className="mb-1.5 px-1 text-[10px] uppercase tracking-wider text-emerald-500/70">
        CSCs (Fokus für Personal-Zuweisung) · {cscs.length}
      </div>

      {compact ? (
        <div className="flex flex-col gap-1.5 sm:flex-row">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="CSC suchen…"
            className="w-full rounded border border-emerald-900/40 bg-[#0a1210] px-2 py-1.5 text-[11px] text-emerald-100 outline-none placeholder:text-emerald-700 focus:border-emerald-600 sm:w-40"
          />
          <select
            id="csc-focus-select"
            className="min-w-0 flex-1 rounded border border-emerald-800/50 bg-[#0a1210] px-2 py-1.5 text-xs text-emerald-100 outline-none focus:border-emerald-600"
            value={activeInList ? activeCscId : ''}
            onChange={(e) => {
              if (e.target.value) setActiveCsc(e.target.value)
            }}
          >
            {!activeInList && (
              <option value="" disabled>
                {selectOptions.length === 0 ? 'Keine Treffer' : 'CSC wählen…'}
              </option>
            )}
            {selectOptions.map((c) => {
              const locked = !clubCanOperate(c)
              return (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {locked ? ' · ohne Leitung' : ''}
                  {c.hasStrohmann ? ' · S' : ''} · {c.members.toLocaleString('de-DE')}
                </option>
              )
            })}
          </select>
        </div>
      ) : (
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {cscs.map((c) => {
            const isActive = c.id === activeCscId
            const locked = !clubCanOperate(c)
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCsc(c.id)}
                className={`min-w-[7.5rem] shrink-0 rounded-lg border px-2.5 py-2 text-left transition ${
                  isActive
                    ? 'border-emerald-600 bg-emerald-900/50 text-emerald-100'
                    : locked
                      ? 'border-amber-900/50 bg-amber-950/20 text-amber-200/80'
                      : 'border-emerald-900/40 bg-[#0a1210] text-emerald-200/70 hover:border-emerald-700'
                }`}
              >
                <div className="font-display truncate text-xs font-bold">{c.name}</div>
                <div className="mt-0.5 text-[10px] opacity-70">
                  {c.manager === 'player'
                    ? 'du'
                    : locked
                      ? 'ohne Leitung'
                      : c.manager === 'ki'
                        ? 'KI'
                        : 'Vorstand'}
                  {' · '}
                  {c.members.toLocaleString('de-DE')} Mitgl.
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
