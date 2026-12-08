import { useEffect, useState } from 'react'
import {
  GROW_ROOMS,
  KELLER_SOFTCAP_MEMBERS,
  RATES,
  ROOM_RELINQUISH_COOLDOWN_MS,
  STRAINS,
  clusterCellCount,
  formatEuro,
  rawPauseAlwaysG,
  rawPauseWithoutCrewG,
  roomLeaseCooldownKey,
  type StrainId,
} from '../../data/gameConfig'
import { useGameStore } from '../../store/gameStore'
import { ActionPad, HarvestIcon } from '../ActionPad'
import { GrowLamp, PlantSprite } from '../CannabisIcons'
import { SectionTitle } from '../SectionTitle'

export function AnbauTab() {
  const rooms = useGameStore((s) => s.rooms)
  const unlockedStrains = useGameStore((s) => s.unlockedStrains)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const cannabisVorrat = useGameStore((s) => s.cannabisVorrat)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const peakMitglieder = useGameStore((s) => s.peakMitglieder)
  const cscCount = useGameStore((s) => s.cscs.length)
  const npcs = useGameStore((s) => s.npcs)
  const staff = useGameStore((s) => s.staff)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const cooldowns = useGameStore((s) => s.cooldowns)
  const unlockRoom = useGameStore((s) => s.unlockRoom)
  const relinquishRoom = useGameStore((s) => s.relinquishRoom)
  const unlockStrain = useGameStore((s) => s.unlockStrain)
  const setRoomStrain = useGameStore((s) => s.setRoomStrain)
  const toggleVent = useGameStore((s) => s.toggleVent)
  const manualHarvest = useGameStore((s) => s.manualHarvest)
  const [confirmRelinquishId, setConfirmRelinquishId] = useState<string | null>(null)
  const [, setTick] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 500)
    return () => clearInterval(id)
  }, [])

  const anbauNpcs = npcs.filter((n) => n.role === 'anbau')
  const hasTrimCrew = npcs.some((n) => n.role === 'ernte') || staff.ernter > 0
  const autoHarvest = anbauNpcs.length > 0 || staff.grower > 0
  const rawWaiting =
    (!hasTrimCrew && cannabisVorrat >= rawPauseWithoutCrewG(cscCount)) ||
    cannabisVorrat >= rawPauseAlwaysG(cscCount)
  const hallRebate = shadyOwned.includes('hall_rebate')
  const parkplatz = shadyOwned.includes('parkplatz')
  const bauGrau = shadyOwned.includes('baurecht_grau')
  const cells = Math.max(1, clusterCellCount(shadyOwned))
  const kellerWeak = mitglieder > KELLER_SOFTCAP_MEMBERS

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <SectionTitle
          as="h2"
          title="Anbau · Gesamtverein"
          help={`Grower/Anbau-NPCs lassen Pflanzen reifen und ernten automatisch → Roh-Vorrat. Abpacken macht der Abpacken-Posten. Hallen skalieren den Ertrag. Zu teuer? Halle abmieten — Miete stoppt, Neu-Anmieten nach ${(ROOM_RELINQUISH_COOLDOWN_MS / 60_000).toFixed(0)} Min. zum Freischalt-Preis.`}
        />
        <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-emerald-400/80">
          <span>
            Anbau-NPCs: {anbauNpcs.length}
            {staff.grower > 0 ? ` · Grower ${staff.grower}` : ''}
          </span>
          <span
            className={
              autoHarvest && !rawWaiting ? 'text-emerald-300' : 'text-amber-300'
            }
          >
            {autoHarvest
              ? rawWaiting
                ? hasTrimCrew
                  ? 'Auto-Ernte wartet – erst abpacken, Regale voll'
                  : 'Auto-Ernte wartet – Abpacken-Crew fehlt, Regale voll'
                : 'Auto-Ernte aktiv'
              : 'Manuelle Ernte nötig'}
          </span>
          <span>Imperium {mitglieder.toLocaleString('de-DE')} Mitgl.</span>
          <span className="text-rose-200/80">Cluster-Zellen: {cells}</span>
        </div>
        {kellerWeak && (
          <p className="mt-2 text-[11px] text-amber-200/85">
            Keller zu klein fürs Imperium (&gt;{KELLER_SOFTCAP_MEMBERS} Mitgl.): Ertrag bricht ein –
            Halle freischalten oder Cluster ausbauen.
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
          const now = Date.now()
          const leaseCdLeft = Math.max(0, (cooldowns[roomLeaseCooldownKey(def.id)] ?? 0) - now)
          const leaseBlocked = leaseCdLeft > 0
          const canUnlock =
            !room.unlocked &&
            !leaseBlocked &&
            Math.max(mitglieder, peakMitglieder ?? 0) >= def.unlockMitglieder &&
            vereinKasse >= cost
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
                <>
                  <button
                    type="button"
                    className="btn btn-primary mt-3 w-full text-xs"
                    disabled={!canUnlock}
                    onClick={() => unlockRoom(def.id)}
                  >
                    {leaseBlocked
                      ? `Sperre noch ${(leaseCdLeft / 60_000).toFixed(1)} Min.`
                      : `Anmietung (${formatEuro(cost)})`}
                  </button>
                  {leaseBlocked && (
                    <p className="mt-1 text-[10px] text-amber-200/75">
                      Nach Abmietung gesperrt — danach wieder voller Freischalt-Preis.
                    </p>
                  )}
                </>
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
                          <span>
                            {room.progress >= 1
                              ? rawWaiting
                                ? 'reif · wartet auf Abpacken'
                                : 'reif'
                              : `${(room.progress * 100).toFixed(0)}%`}
                          </span>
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
                  {confirmRelinquishId === def.id ? (
                    <div className="mt-3 rounded border border-rose-900/50 bg-rose-950/35 px-2 py-2">
                      <p className="text-[10px] text-rose-100/85">
                        {def.name} wirklich abmieten? Miete stoppt sofort. Keine Kaution zurück.
                        Neu-Anmieten erst nach {(ROOM_RELINQUISH_COOLDOWN_MS / 60_000).toFixed(0)}{' '}
                        Min. zum vollen Preis ({formatEuro(cost)}).
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        <button
                          type="button"
                          className="btn btn-danger text-[10px] px-2 py-1"
                          onClick={() => {
                            relinquishRoom(def.id)
                            setConfirmRelinquishId(null)
                          }}
                        >
                          Ja, abmieten
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost text-[10px] px-2 py-1"
                          onClick={() => setConfirmRelinquishId(null)}
                        >
                          Abbrechen
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-ghost mt-3 w-full text-[10px] text-rose-200/80"
                      onClick={() => setConfirmRelinquishId(def.id)}
                    >
                      Abmieten (−{formatEuro(def.baseRentMonat)}/Mon)
                    </button>
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
