import {
  GROW_ROOMS,
  KELLER_SOFTCAP_MEMBERS,
  RATES,
  STRAINS,
  clusterCellCount,
  formatEuro,
  type StrainId,
} from '../../data/gameConfig'
import { useGameStore } from '../../store/gameStore'
import { ActionPad, HarvestIcon } from '../ActionPad'
import { GrowLamp, PlantSprite } from '../CannabisIcons'

export function AnbauTab() {
  const rooms = useGameStore((s) => s.rooms)
  const unlockedStrains = useGameStore((s) => s.unlockedStrains)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const npcs = useGameStore((s) => s.npcs)
  const staff = useGameStore((s) => s.staff)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const unlockRoom = useGameStore((s) => s.unlockRoom)
  const unlockStrain = useGameStore((s) => s.unlockStrain)
  const setRoomStrain = useGameStore((s) => s.setRoomStrain)
  const toggleVent = useGameStore((s) => s.toggleVent)
  const manualHarvest = useGameStore((s) => s.manualHarvest)

  const anbauNpcs = npcs.filter((n) => n.role === 'anbau')
  const autoHarvest = anbauNpcs.length > 0 || staff.grower > 0
  const hallRebate = shadyOwned.includes('hall_rebate')
  const parkplatz = shadyOwned.includes('parkplatz')
  const bauGrau = shadyOwned.includes('baurecht_grau')
  const cells = Math.max(1, clusterCellCount(shadyOwned))
  const kellerWeak = mitglieder > KELLER_SOFTCAP_MEMBERS

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">
          Anbau & Ernten · Gesamtverein
        </h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Grower/Anbau-NPCs lassen Pflanzen reifen und ernten automatisch → Roh-Vorrat. Curen macht
          der Cure/Trimm-Posten. Hallen/Cluster skalieren den Ertrag.
        </p>
        <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-emerald-400/80">
          <span>
            Anbau-NPCs: {anbauNpcs.length}
            {staff.grower > 0 ? ` · Grower ${staff.grower}` : ''}
          </span>
          <span className={autoHarvest ? 'text-emerald-300' : 'text-amber-300'}>
            {autoHarvest ? 'Auto-Ernte aktiv' : 'Manuelle Ernte nötig'}
          </span>
          <span>Imperium {mitglieder.toLocaleString('de-DE')} Mitgl.</span>
          <span className="text-rose-200/80">Cluster-Zellen: {cells}</span>
        </div>
        {kellerWeak && (
          <p className="mt-2 text-[11px] text-amber-200/85">
            Keller-Softcap aktiv (&gt;{KELLER_SOFTCAP_MEMBERS} Mitgl.): Ertrag bricht ein – Halle
            freischalten oder Cluster ausbauen.
          </p>
        )}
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
                  <div
                    className="font-display text-sm font-semibold"
                    style={{
                      color:
                        strain.rarity === 'rare'
                          ? '#c084fc'
                          : strain.rarity === 'legendary'
                            ? '#fbbf24'
                            : '#a7f3d0',
                    }}
                  >
                    {strain.name}
                  </div>
                  {!owned && (
                    <button
                      type="button"
                      className="btn btn-ghost text-[10px]"
                      disabled={vereinKasse < strain.unlockCost}
                      onClick={() => unlockStrain(strain.id)}
                    >
                      {formatEuro(strain.unlockCost)}
                    </button>
                  )}
                  {owned && <span className="text-[10px] text-emerald-500">frei</span>}
                </div>
                <p className="mt-1 text-[10px] text-emerald-200/50">{strain.description}</p>
                <p className="mt-1 text-[10px] text-emerald-600">
                  ~{strain.yieldPerCycle} g/Zyklus · {(strain.cycleMs / 1000).toFixed(0)}s Basis
                </p>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {GROW_ROOMS.map((def) => {
          const room = rooms.find((r) => r.id === def.id)
          if (!room) return null
          let cost = def.unlockCost
          if (hallRebate) cost = Math.floor(cost * 0.75)
          if (parkplatz) cost = Math.floor(cost * 0.9)
          if (bauGrau) cost = Math.floor(cost * 0.7)
          const canUnlock =
            !room.unlocked && mitglieder >= def.unlockMitglieder && vereinKasse >= cost
          const ready = room.unlocked && room.progress >= RATES.manualHarvestMinProgress
          const hallCells = def.id === 'keller' ? 1 : cells
          return (
            <div key={def.id} className="card overflow-hidden p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display font-bold text-emerald-100">{def.name}</div>
                  <div className="text-[10px] text-emerald-600">
                    Miete {formatEuro(def.baseRentMonat)}/Mon · {def.tents} Zelte
                    {hallCells > 1 ? ` · ${hallCells} Zellen` : ''} · ab {def.unlockMitglieder}{' '}
                    Mitgl.
                  </div>
                </div>
                <GrowLamp size={28} />
              </div>
              {!room.unlocked ? (
                <button
                  type="button"
                  className="btn btn-primary mt-3 w-full text-xs"
                  disabled={!canUnlock}
                  onClick={() => unlockRoom(def.id)}
                >
                  Freischalten ({formatEuro(cost)})
                </button>
              ) : (
                <>
                  <div className="relative mt-3 overflow-hidden rounded-lg border border-emerald-950 bg-[#07110c] p-3">
                    <div className="flex items-end gap-3">
                      <div className="flex h-16 w-14 shrink-0 items-end justify-center overflow-hidden">
                        <PlantSprite stage={room.progress} moldy={room.moldRiskVisual > 0.45} size={48} />
                      </div>
                      <div className="min-w-0 flex-1 pb-1">
                        <div className="mb-1 flex justify-between text-[10px] text-emerald-500">
                          <span>Zyklus</span>
                          <span>{(room.progress * 100).toFixed(0)}%</span>
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{ width: `${Math.min(100, room.progress * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <select
                      className="rounded border border-emerald-900/50 bg-[#070d0a] px-2 py-1 text-[11px] text-emerald-100"
                      value={room.strainId}
                      onChange={(e) => setRoomStrain(def.id, e.target.value as StrainId)}
                    >
                      {STRAINS.filter((s) => unlockedStrains.includes(s.id)).map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className={`btn text-[10px] ${room.saveOnVent ? 'btn-danger' : 'btn-ghost'}`}
                      onClick={() => toggleVent(def.id)}
                    >
                      {room.saveOnVent ? 'Lüftung gespart' : 'Lüftung ok'}
                    </button>
                  </div>
                  <div className="mt-3">
                    <ActionPad
                      tone="harvest"
                      title={ready ? 'Ernten' : 'Noch nicht reif'}
                      subtitle={
                        ready
                          ? autoHarvest
                            ? 'Manuell möglich · Zyklus voll'
                            : 'Zyklus voll · tippen!'
                          : `${(room.progress * 100).toFixed(0)} % · ab ${(RATES.manualHarvestMinProgress * 100).toFixed(0)} %`
                      }
                      icon={<HarvestIcon size={26} />}
                      ready={ready}
                      disabled={!ready}
                      onClick={() => manualHarvest(def.id)}
                    />
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
