import { GROW_ROOMS, STRAINS, formatEuro, type StrainId } from '../../data/gameConfig'
import { useGameStore } from '../../store/gameStore'
import { clubCanOperate, getActiveClub } from '../../store/vereinLogic'
import { GrowLamp, PlantSprite } from '../CannabisIcons'

export function AnbauTab() {
  const rooms = useGameStore((s) => s.rooms)
  const unlockedStrains = useGameStore((s) => s.unlockedStrains)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const cscs = useGameStore((s) => s.cscs)
  const activeCscId = useGameStore((s) => s.activeCscId)
  const setTab = useGameStore((s) => s.setTab)
  const unlockRoom = useGameStore((s) => s.unlockRoom)
  const unlockStrain = useGameStore((s) => s.unlockStrain)
  const setRoomStrain = useGameStore((s) => s.setRoomStrain)
  const toggleVent = useGameStore((s) => s.toggleVent)

  const club = getActiveClub(cscs, activeCscId)
  const operable = clubCanOperate(club)
  const gateMembers = club?.isHq ? mitglieder : (club?.members ?? 0)

  if (!operable) {
    return (
      <div className="space-y-4">
        <div className="card border-amber-900/50 bg-amber-950/20 p-4">
          <h2 className="font-display text-lg font-bold text-amber-100">Anbau gesperrt</h2>
          <p className="mt-2 text-sm text-amber-100/80">
            {club?.name ?? 'Filiale'} hat keinen Vorstand. Gründung reicht nicht – erst jemanden einsetzen,
            dann Grow und Ausbau.
          </p>
          <button
            type="button"
            className="btn btn-primary mt-3 text-xs"
            onClick={() => setTab('personal')}
          >
            Vorstand zuweisen
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">
          Anbaustelle · {club?.name}
        </h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Grow für den aktiven Verein. Mitglieder hier: {gateMembers.toLocaleString('de-DE')}.
        </p>
      </div>

      <div className="card p-4">
        <h3 className="font-display font-bold text-emerald-100">Sorten</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {STRAINS.map((strain) => {
            const owned = unlockedStrains.includes(strain.id)
            const rare =
              strain.rarity === 'rare'
                ? 'border-purple-700/50'
                : strain.rarity === 'legendary'
                  ? 'border-amber-600/40'
                  : 'border-emerald-900/40'
            return (
              <div key={strain.id} className={`rounded-lg border ${rare} bg-[#0a1210] p-3`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="font-display font-semibold text-sm" style={{
                    color: strain.rarity === 'rare' ? '#c084fc' : strain.rarity === 'legendary' ? '#fbbf24' : '#a7f3d0',
                  }}>
                    {strain.name}
                  </div>
                  {owned ? (
                    <span className="text-[10px] text-emerald-500">freigeschaltet</span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-ghost text-xs"
                      disabled={vereinKasse < strain.unlockCost}
                      onClick={() => unlockStrain(strain.id)}
                    >
                      {formatEuro(strain.unlockCost)}
                    </button>
                  )}
                </div>
                <p className="mt-1 text-xs text-emerald-200/50">{strain.description}</p>
                <p className="mt-1 text-[10px] text-emerald-600">
                  {strain.yieldPerCycle} g/Zyklus · {(strain.cycleMs / 1000).toFixed(0)}s
                </p>
              </div>
            )
          })}
        </div>
      </div>

      <div className="space-y-3">
        {GROW_ROOMS.map((def) => {
          const room = rooms.find((r) => r.id === def.id)!
          const canUnlock =
            !room.unlocked &&
            gateMembers >= def.unlockMitglieder &&
            vereinKasse >= def.unlockCost

          if (!room.unlocked) {
            return (
              <div key={def.id} className="card p-4 opacity-80">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display font-bold text-emerald-100/70">{def.name}</h3>
                    <p className="text-xs text-emerald-600">
                      Ab {def.unlockMitglieder} Mitglieder · {def.tents} Zelte · Miete{' '}
                      {formatEuro(def.baseRentMonat)}/Monat
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary text-sm"
                    disabled={!canUnlock}
                    onClick={() => unlockRoom(def.id)}
                  >
                    Freischalten ({formatEuro(def.unlockCost)})
                  </button>
                </div>
              </div>
            )
          }

          return (
            <div key={def.id} className="card overflow-hidden p-0">
              <div className="border-b border-emerald-900/40 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-emerald-100">{def.name}</h3>
                  <p className="text-xs text-emerald-500">{def.tents} Zelte</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="text-xs text-emerald-200/70">
                    Sorte{' '}
                    <select
                      className="ml-1 rounded border border-emerald-800 bg-[#0a1210] px-2 py-1 text-emerald-100"
                      value={room.strainId}
                      onChange={(e) => setRoomStrain(def.id, e.target.value as StrainId)}
                    >
                      {unlockedStrains.map((id) => {
                        const s = STRAINS.find((x) => x.id === id)!
                        return (
                          <option key={id} value={id}>
                            {s.name}
                          </option>
                        )
                      })}
                    </select>
                  </label>
                  <button
                    type="button"
                    className={`btn text-xs ${room.saveOnVent ? 'btn-danger' : 'btn-ghost'}`}
                    onClick={() => toggleVent(def.id)}
                  >
                    {room.saveOnVent ? 'Lüftung: GESPART' : 'Lüftung: VOLL'}
                  </button>
                </div>
              </div>

              {/* 2D Grow Hall */}
              <div className="relative min-h-[140px] bg-[#060b09] px-4 py-6">
                <div className="absolute inset-0 opacity-40"
                  style={{
                    background: room.saveOnVent
                      ? 'radial-gradient(ellipse at 50% 0%, rgba(132,204,22,0.2), transparent 55%)'
                      : 'radial-gradient(ellipse at 30% 0%, rgba(168,85,247,0.25), transparent 40%), radial-gradient(ellipse at 70% 0%, rgba(248,250,252,0.15), transparent 40%)',
                  }}
                />
                {room.saveOnVent && (
                  <div className="mold-fog pointer-events-none absolute inset-x-8 top-8 h-16 rounded-full bg-lime-500/10 blur-md" />
                )}
                <div className="relative flex justify-around">
                  {Array.from({ length: Math.min(def.tents, 8) }).map((_, i) => (
                    <div key={i} className="flex flex-col items-center">
                      <GrowLamp size={36} purple={i % 2 === 0 && !room.saveOnVent} />
                      <PlantSprite
                        stage={room.progress}
                        moldy={room.saveOnVent && room.moldRiskVisual > 0.3}
                        size={42}
                      />
                    </div>
                  ))}
                </div>
                <div className="relative mt-4">
                  <div className="mb-1 flex justify-between text-[10px] text-emerald-500">
                    <span>Wachstum</span>
                    <span>{(room.progress * 100).toFixed(0)}%</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={room.saveOnVent ? 'progress-fill mold' : 'progress-fill haze'}
                      style={{ width: `${room.progress * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
