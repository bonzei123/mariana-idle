import { useEffect, useState } from 'react'
import {
  LAWYER_QUIT_SHADY_LEVEL,
  MAX_MEMBERS_PER_CSC,
  RATES,
  STAFF,
  formatEuro,
  staffCost,
  type StaffId,
} from '../../data/gameConfig'
import {
  NPC_ROLES,
  isVorstandKandidat,
  isVorstandSuitable,
  roleLabel,
  type NpcRole,
} from '../../data/npcConfig'
import {
  staffSlotsForMembers,
  usedStaffSlotsOnCsc,
  useGameStore,
} from '../../store/gameStore'

export function PersonalTab() {
  const staff = useGameStore((s) => s.staff)
  const npcs = useGameStore((s) => s.npcs)
  const cscs = useGameStore((s) => s.cscs)
  const activeCscId = useGameStore((s) => s.activeCscId)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const lawyerQuit = useGameStore((s) => s.lawyerQuit)
  const shadyLevel = useGameStore((s) => s.shadyLevel)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const lastPassiveScoutAt = useGameStore((s) => s.lastPassiveScoutAt)
  const hireStaff = useGameStore((s) => s.hireStaff)
  const dismissNpc = useGameStore((s) => s.dismissNpc)
  const assignNpc = useGameStore((s) => s.assignNpc)
  const bulkAssignIdle = useGameStore((s) => s.bulkAssignIdle)
  const setCscManager = useGameStore((s) => s.setCscManager)
  const setTab = useGameStore((s) => s.setTab)

  const unlocked = shadyOwned.includes('auto_scout')
  const intervalMs = unlocked
    ? Math.floor(
        RATES.scoutIntervalMs *
          (shadyOwned.includes('scout_tempo') ? RATES.scoutTempoMult : 1),
      )
    : RATES.scoutIntervalMs
  const chance = Math.min(
    0.92,
    RATES.scoutPassiveChance *
      (shadyOwned.includes('scout_radar') ? RATES.scoutRadarChanceMult : 1),
  )

  const [, setTick] = useState(0)
  useEffect(() => {
    if (!unlocked) return
    const id = window.setInterval(() => setTick((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [unlocked])

  const now = Date.now()
  const nextIn = unlocked ? Math.max(0, intervalMs - (now - lastPassiveScoutAt)) : 0

  const activeClub = cscs.find((c) => c.id === activeCscId) ?? cscs[0]
  const clubNpcs = npcs.filter((n) => n.assignedCscId === activeClub?.id)
  const totalSlots = activeClub ? staffSlotsForMembers(activeClub.members) : 0
  const usedSlots = activeClub ? usedStaffSlotsOnCsc(npcs, activeClub.id) : 0
  const slotsFull = usedSlots >= totalSlots

  const kandidaten = npcs.filter((n) => n.role === 'idle' && isVorstandKandidat(n))
  const idleCount = clubNpcs.filter((n) => n.role === 'idle').length
  const idleBulk = clubNpcs.filter((n) => n.role === 'idle' && !isVorstandKandidat(n)).length

  const contractStaff = STAFF.filter((d) =>
    ['inkasso', 'anwalt', 'verteidiger'].includes(d.id),
  )

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">Personal</h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          NPCs gehören zu einem CSC (aktuell: {activeClub?.name ?? '—'}). Max.{' '}
          {MAX_MEMBERS_PER_CSC} Mitglieder/CSC. Hat der CSC einen Vorstand, weist der Idle selbst zu.
          Wegschicken: −{RATES.scoutDismissTrustHit} % Vertrauen.
        </p>
      </div>

      <div className="card border-amber-900/40 p-4">
        <h3 className="font-display font-bold text-amber-200">Slots · {activeClub?.name}</h3>
        <p className="mt-1 text-xs text-emerald-200/65">
          Roster {usedSlots}/{totalSlots}
          {idleCount > 0 ? ` · davon ${idleCount} Idle` : ''}
          {slotsFull ? ' · VOLL – Scout für diesen CSC pausiert' : ''}
          {activeClub
            ? ` · Mitglieder ${activeClub.members}/${MAX_MEMBERS_PER_CSC}`
            : ''}
        </p>
        <ul className="mt-2 space-y-1 text-xs text-emerald-200/75">
          {cscs.map((c) => {
            const cap = staffSlotsForMembers(c.members)
            const used = usedStaffSlotsOnCsc(npcs, c.id)
            const active = c.id === activeCscId
            return (
              <li
                key={c.id}
                className={`flex justify-between gap-2 rounded border px-2 py-1 ${
                  active ? 'border-amber-700/50 bg-amber-950/20' : 'border-emerald-950'
                }`}
              >
                <span className="truncate">
                  {c.name}
                  <span className="text-emerald-600">
                    {' '}
                    · {c.members}/{MAX_MEMBERS_PER_CSC}
                  </span>
                </span>
                <span className={used >= cap ? 'text-rose-300' : 'text-amber-300'}>
                  NPCs {used}/{cap}
                </span>
              </li>
            )
          })}
        </ul>
        <p className="mt-2 text-[10px] text-emerald-600">
          +1 Slot je {RATES.staffSlotsPerMembers} Mitglieder (max. {RATES.staffSlotsMaxPerCsc}/CSC).
          Liste unten zeigt nur den aktiven CSC (Umschalter oben).
        </p>
      </div>

      <div className="card border-sky-900/40 p-4">
        <h3 className="font-display font-bold text-sky-200">Mitglieder-Scouting</h3>
        {!unlocked ? (
          <>
            <p className="mt-1 text-xs text-emerald-200/65">
              Gesperrt. Freischaltung ausschließlich im Skilltree unter{' '}
              <span className="text-amber-300">Firmengeflecht → Büro → Mitglieder-Scouting</span>.
            </p>
            <button
              type="button"
              className="btn btn-gold mt-3 text-sm"
              onClick={() => setTab('shady')}
            >
              Zum Skilltree
            </button>
          </>
        ) : (
          <>
            <p className="mt-1 text-xs text-emerald-200/65">
              Aktiv · Intervall {(intervalMs / 60_000).toFixed(1)} Min · Trefferchance{' '}
              {Math.round(chance * 100)} % · aktiver CSC {usedSlots}/{totalSlots}
              {shadyOwned.includes('scout_tempo') ? ' · Tempo' : ''}
              {shadyOwned.includes('scout_radar') ? ' · Radar' : ''}
            </p>
            <p className="mt-2 text-[11px] text-sky-300/80">
              {slotsFull
                ? 'Slots voll – kein neuer Scout bis Wegschicken oder Wachstum.'
                : nextIn > 0
                  ? `Nächster Scan in ca. ${Math.ceil(nextIn / 1000)}s`
                  : 'Scan steht an…'}
            </p>
          </>
        )}
      </div>

      <div className="card border-pink-900/40 p-4">
        <h3 className="font-display font-bold text-pink-200">Vorstandskandidaten</h3>
        <p className="mt-1 text-xs text-emerald-200/65">
          Frei: {kandidaten.length}. Trait selten (~
          {(RATES.vorstandKandidatChance * 100).toFixed(0)} %). Für neuen CSC → Expansion.
        </p>
        {kandidaten.length > 0 ? (
          <ul className="mt-2 space-y-1 text-xs text-pink-200/80">
            {kandidaten.map((n) => (
              <li key={n.id}>
                {n.name} · L{n.linientreue} / G{n.geistig}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[11px] text-amber-200/70">
            {unlocked ? 'Noch keiner – warte auf Passiv-Scout.' : 'Zuerst Scouting im Skilltree freischalten.'}
          </p>
        )}
        <button
          type="button"
          className="btn btn-ghost mt-2 text-[10px]"
          onClick={() => setTab('expansion')}
        >
          Zur Expansion
        </button>
      </div>

      {idleBulk > 0 && (
        <div className="card p-3">
          <h3 className="font-display text-sm font-bold text-emerald-100">
            Bulk → {activeClub?.name} ({idleBulk} Idle ohne Kandidat)
          </h3>
          <p className="mt-1 text-[10px] text-emerald-600">
            Vorstandskandidaten bleiben Idle. Mit eingesetztem Vorstand läuft Zuweisung oft automatisch.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {NPC_ROLES.filter((r) => r.id !== 'vorstand').map((r) => (
              <button
                key={r.id}
                type="button"
                className="btn btn-primary text-[10px] px-2 py-1"
                onClick={() => bulkAssignIdle(r.id as NpcRole)}
              >
                Idle → {r.label.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-2 md:grid-cols-2">
        {clubNpcs.length === 0 && (
          <div className="card col-span-full p-6 text-center text-sm text-emerald-200/40">
            {unlocked
              ? `Keine NPCs bei ${activeClub?.name ?? 'diesem CSC'}. Scout füllt freie Slots.`
              : 'Skilltree → Mitglieder-Scouting, dann kommen Kandidaten von allein.'}
          </div>
        )}
        {clubNpcs.map((n) => {
          const kandidat = isVorstandKandidat(n)
          const isVorstand = n.role === 'vorstand'
          return (
            <div
              key={n.id}
              className={`card p-3 ${kandidat ? 'border-pink-800/50' : ''} ${
                n.role === 'idle' ? 'border-sky-900/40' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-display font-bold text-emerald-100">{n.name}</div>
                  <div className="text-[10px] text-emerald-600">
                    {roleLabel(n.role)}
                    {n.assignedCscId
                      ? ` · ${cscs.find((c) => c.id === n.assignedCscId)?.name ?? n.assignedCscId}`
                      : ''}
                  </div>
                </div>
                {kandidat && !isVorstand && (
                  <span className="rounded border border-pink-600 px-1.5 py-0.5 text-[9px] text-pink-200">
                    Vorstandskandidat
                  </span>
                )}
              </div>
              <div className="mt-3 space-y-1.5">
                <StatBar label="Körperlich" value={n.koerperlich} color="#34d399" />
                <StatBar label="Geistig" value={n.geistig} color="#38bdf8" />
                <StatBar label="Linientreue" value={n.linientreue} color="#f472b6" />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {NPC_ROLES.filter((r) => r.id !== 'vorstand').map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className="btn btn-ghost text-[10px] px-2 py-1"
                    disabled={n.role === r.id || isVorstand}
                    onClick={() => assignNpc(n.id, r.id as NpcRole)}
                  >
                    → {r.label.split(' ')[0]}
                  </button>
                ))}
                {n.role !== 'idle' && n.role !== 'vorstand' && (
                  <button
                    type="button"
                    className="btn btn-ghost text-[10px] px-2 py-1"
                    onClick={() => assignNpc(n.id, 'idle')}
                  >
                    Freistellen
                  </button>
                )}
                {isVorstand && (
                  <button
                    type="button"
                    className="btn btn-danger text-[10px] px-2 py-1"
                    onClick={() => n.assignedCscId && setCscManager(n.assignedCscId, 'none')}
                  >
                    Ablösen
                  </button>
                )}
                {n.role === 'idle' &&
                  isVorstandSuitable(n) &&
                  activeClub &&
                  (activeClub.manager === 'player' || activeClub.manager === 'none') &&
                  (n.assignedCscId === activeClub.id || !n.assignedCscId) && (
                    <button
                      type="button"
                      className="btn btn-primary text-[10px] px-2 py-1"
                      onClick={() => setCscManager(activeClub.id, 'loyal', n.id)}
                      title={
                        activeClub.manager === 'player'
                          ? `Starter-CSC: ${formatEuro(Math.floor(RATES.cscLoyalCost * 0.5))}`
                          : formatEuro(RATES.cscLoyalCost)
                      }
                    >
                      Als Vorstand einsetzen
                    </button>
                  )}
                {kandidat && n.role === 'idle' && (
                  <button
                    type="button"
                    className="btn btn-haze text-[10px] px-2 py-1"
                    onClick={() => setTab('expansion')}
                  >
                    CSC gründen…
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-danger text-[10px] px-2 py-1"
                  title={`Wegschicken: −${RATES.scoutDismissTrustHit} % Vertrauen`}
                  onClick={() => dismissNpc(n.id)}
                >
                  Wegschicken (−{RATES.scoutDismissTrustHit}% Vertr.)
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="card p-4">
        <h3 className="font-display font-bold text-emerald-100">Schein-Verträge</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {contractStaff.map((def) => {
            const owned = staff[def.id as StaffId]
            const cost = staffCost(def, owned)
            const maxed = owned >= def.max
            const blocked = def.id === 'anwalt' && lawyerQuit
            const canPay =
              def.id === 'verteidiger'
                ? vereinKasse >= cost || privatVermoegen >= cost
                : vereinKasse >= cost
            return (
              <div key={def.id} className="rounded-lg border border-emerald-900/40 bg-[#0a1210] p-3">
                <div className="font-display text-sm font-bold text-emerald-100">{def.name}</div>
                <p className="mt-1 text-[10px] text-emerald-200/50">{def.description}</p>
                <p className="mt-1 text-[10px] text-emerald-600">
                  {owned}/{def.max} · {formatEuro(cost)}
                </p>
                <button
                  type="button"
                  className={`btn mt-2 w-full text-xs ${def.id === 'inkasso' ? 'btn-gold' : 'btn-primary'}`}
                  disabled={maxed || blocked || !canPay}
                  onClick={() => hireStaff(def.id as StaffId)}
                >
                  {blocked ? 'Mandat beendet' : maxed ? 'Maximum' : 'Einstellen'}
                </button>
              </div>
            )
          })}
        </div>
        {shadyLevel >= LAWYER_QUIT_SHADY_LEVEL - 1 && !lawyerQuit && (
          <p className="mt-2 text-[10px] text-amber-200/70">
            Anwalt unruhig · Shady {shadyLevel}/{LAWYER_QUIT_SHADY_LEVEL}
          </p>
        )}
      </div>
    </div>
  )
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="mb-0.5 flex justify-between text-[10px]" style={{ color }}>
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="progress-track">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  )
}
