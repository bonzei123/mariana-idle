import { useEffect, useMemo, useState } from 'react'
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
  roleUsedOnCsc,
  type NpcRole,
} from '../../data/npcConfig'
import {
  rosterSkillExtraSlots,
  staffSlotsForMembers,
  usedStaffSlotsOnCsc,
  useGameStore,
} from '../../store/gameStore'
import { HelpHint } from '../HelpHint'
import { SectionTitle } from '../SectionTitle'

type SlotSortKey = 'order' | 'name' | 'npcs' | 'kandidaten' | 'slots' | 'members'
type SortDir = 'asc' | 'desc'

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
  const cooldowns = useGameStore((s) => s.cooldowns)
  const hireStaff = useGameStore((s) => s.hireStaff)
  const fireStaff = useGameStore((s) => s.fireStaff)
  const dismissNpc = useGameStore((s) => s.dismissNpc)
  const assignNpc = useGameStore((s) => s.assignNpc)
  const bulkAssignIdle = useGameStore((s) => s.bulkAssignIdle)
  const setCscManager = useGameStore((s) => s.setCscManager)
  const setActiveCsc = useGameStore((s) => s.setActiveCsc)
  const setTab = useGameStore((s) => s.setTab)
  const manualScout = useGameStore((s) => s.manualScout)
  const scoutLifetime = useGameStore((s) => s.scoutLifetime)
  const scoutHistory = useGameStore((s) => s.scoutHistory)
  const [confirmDismissId, setConfirmDismissId] = useState<string | null>(null)
  const [confirmFireId, setConfirmFireId] = useState<StaffId | null>(null)
  const [slotSort, setSlotSort] = useState<{ key: SlotSortKey; dir: SortDir }>({
    key: 'order',
    dir: 'asc',
  })

  const manualUnlocked = shadyOwned.includes('manual_scout') || shadyOwned.includes('auto_scout')
  const passiveUnlocked = shadyOwned.includes('auto_scout')
  const intervalMs = passiveUnlocked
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
  const manualChance = Math.min(
    0.95,
    RATES.manualScoutChance *
      (shadyOwned.includes('scout_radar') ? RATES.scoutRadarChanceMult : 1),
  )

  const [, setTick] = useState(0)
  useEffect(() => {
    if (!manualUnlocked && !passiveUnlocked) return
    const id = window.setInterval(() => setTick((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [manualUnlocked, passiveUnlocked])

  const now = Date.now()
  const nextIn = passiveUnlocked ? Math.max(0, intervalMs - (now - lastPassiveScoutAt)) : 0
  const manualCd = Math.max(0, (cooldowns.manualScout ?? 0) - now)

  const activeClub = cscs.find((c) => c.id === activeCscId) ?? cscs[0]
  const clubNpcs = npcs.filter((n) => n.assignedCscId === activeClub?.id)
  const rosterExtra = rosterSkillExtraSlots(shadyOwned)
  const totalSlots = activeClub
    ? staffSlotsForMembers(activeClub.members, rosterExtra)
    : 0
  const usedSlots = activeClub ? usedStaffSlotsOnCsc(npcs, activeClub.id) : 0
  const slotsFull = usedSlots >= totalSlots
  const activeKandidaten = clubNpcs.filter((n) => isVorstandKandidat(n)).length

  const kandidaten = npcs.filter((n) => n.role === 'idle' && isVorstandKandidat(n))
  const idleCount = clubNpcs.filter((n) => n.role === 'idle').length
  const idleBulk = clubNpcs.filter((n) => n.role === 'idle' && !isVorstandKandidat(n)).length

  const contractStaff = STAFF

  const slotRows = useMemo(() => {
    const rows = cscs.map((c, order) => {
      const clubStaff = npcs.filter((n) => n.role !== 'vorstand' && n.assignedCscId === c.id)
      const npcCount = clubStaff.length
      const kandidatCount = clubStaff.filter((n) => isVorstandKandidat(n)).length
      const slots = staffSlotsForMembers(c.members, rosterExtra)
      return {
        id: c.id,
        order,
        name: c.name,
        members: c.members,
        npcs: npcCount,
        kandidaten: kandidatCount,
        slots,
        full: npcCount >= slots,
      }
    })
    const dir = slotSort.dir === 'asc' ? 1 : -1
    rows.sort((a, b) => {
      switch (slotSort.key) {
        case 'name':
          return dir * a.name.localeCompare(b.name, 'de')
        case 'npcs':
          return dir * (a.npcs - b.npcs)
        case 'kandidaten':
          return dir * (a.kandidaten - b.kandidaten)
        case 'slots':
          return dir * (a.slots - b.slots)
        case 'members':
          return dir * (a.members - b.members)
        case 'order':
        default:
          return dir * (a.order - b.order)
      }
    })
    return rows
  }, [cscs, npcs, rosterExtra, slotSort])

  const toggleSlotSort = (key: SlotSortKey) => {
    setSlotSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
        : { key, dir: key === 'order' || key === 'name' ? 'asc' : 'desc' },
    )
  }

  const sortMark = (key: SlotSortKey) => {
    if (slotSort.key !== key) return ''
    return slotSort.dir === 'asc' ? ' ↑' : ' ↓'
  }

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <SectionTitle
          as="h2"
          title="Team"
          help={`Mitglieder-NPCs ehrenamtlich (kein Lohn). Scheinverträge kosten. Vorstand einsetzen (auch Starter): passives Mitgl.-Wachstum, Auto-Zuweisung Idle→Rollen, Siphon je Linientreue, +Vertrauen/Mon. Gründung braucht Vorstandskandidat → Expansion.`}
        />
      </div>

      <div className="card border-amber-900/40 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display font-bold text-amber-200">
            Slots · {activeClub?.name ?? '—'}
          </h3>
          <HelpHint help="Spalten: NPCs / Vorstandskandidaten / Max-Slots. Klick auf Zeile = Fokus-CSC. Klick auf Kopf = sortieren. Standard: Gründungsreihenfolge." />
        </div>
        <p className="mt-1 text-xs text-emerald-200/65">
          Fokus {usedSlots}/{activeKandidaten}/{totalSlots}
          {idleCount > 0 ? ` · davon ${idleCount} Idle` : ''}
          {slotsFull ? ' · VOLL – Scout für diesen CSC pausiert' : ''}
          {activeClub
            ? ` · Mitglieder ${activeClub.members}/${MAX_MEMBERS_PER_CSC}`
            : ''}
        </p>

        <div className="mt-3 max-h-56 overflow-auto rounded-lg border border-emerald-950/80">
          <table className="w-full min-w-[22rem] border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 bg-[#0c1612]">
              <tr className="border-b border-emerald-900/60 text-[10px] uppercase tracking-wide text-emerald-500">
                <th className="px-2 py-1.5 font-semibold">
                  <button
                    type="button"
                    className="hover:text-emerald-200"
                    onClick={() => toggleSlotSort('order')}
                  >
                    # {sortMark('order')}
                  </button>
                </th>
                <th className="px-2 py-1.5 font-semibold">
                  <button
                    type="button"
                    className="hover:text-emerald-200"
                    onClick={() => toggleSlotSort('name')}
                  >
                    CSC {sortMark('name')}
                  </button>
                </th>
                <th className="px-2 py-1.5 font-semibold">
                  <button
                    type="button"
                    className="hover:text-emerald-200"
                    onClick={() => toggleSlotSort('members')}
                  >
                    Mitgl. {sortMark('members')}
                  </button>
                </th>
                <th className="px-2 py-1.5 text-right font-semibold">
                  <button
                    type="button"
                    className="hover:text-emerald-200"
                    onClick={() => {
                      setSlotSort((prev) => {
                        const cycle: SlotSortKey[] = ['npcs', 'kandidaten', 'slots']
                        if (!cycle.includes(prev.key)) {
                          return { key: 'npcs', dir: 'desc' }
                        }
                        if (prev.dir === 'desc') return { key: prev.key, dir: 'asc' }
                        const i = cycle.indexOf(prev.key)
                        return { key: cycle[(i + 1) % cycle.length], dir: 'desc' }
                      })
                    }}
                    title="NPCs / Vorstandskandidaten / Max-Slots — Klick wechselt Sortierspalte"
                  >
                    NPCs/Kand./Max
                    {slotSort.key === 'npcs' ||
                    slotSort.key === 'kandidaten' ||
                    slotSort.key === 'slots'
                      ? sortMark(slotSort.key)
                      : ''}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {slotRows.map((row) => {
                const active = row.id === activeCscId
                return (
                  <tr
                    key={row.id}
                    className={`cursor-pointer border-b border-emerald-950/70 transition ${
                      active
                        ? 'bg-amber-950/35 text-amber-100'
                        : 'text-emerald-200/80 hover:bg-emerald-950/40'
                    }`}
                    onClick={() => setActiveCsc(row.id)}
                    aria-selected={active}
                  >
                    <td className="px-2 py-1.5 tabular-nums text-emerald-600">
                      {row.order + 1}
                    </td>
                    <td className="max-w-[10rem] truncate px-2 py-1.5 font-display font-semibold">
                      {row.name}
                      {active ? (
                        <span className="ml-1 text-[9px] font-normal text-amber-400">aktiv</span>
                      ) : null}
                    </td>
                    <td className="px-2 py-1.5 tabular-nums text-emerald-500">
                      {row.members}/{MAX_MEMBERS_PER_CSC}
                    </td>
                    <td
                      className={`px-2 py-1.5 text-right tabular-nums ${
                        row.full ? 'text-rose-300' : 'text-amber-300'
                      }`}
                    >
                      {row.npcs}/{row.kandidaten}/{row.slots}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[10px] text-emerald-600">
          Format NPCs/Kandidaten/Max · +1 Platz je {RATES.staffSlotsPerMembers} Mitglieder (max.{' '}
          {RATES.staffSlotsMaxPerCsc} pro Club). Zeile antippen wählt den CSC für die Liste unten.
        </p>
      </div>

      <div className="card border-sky-900/40 p-4">
        <SectionTitle
          title={<span className="text-sky-200">Mitglieder-Scouting</span>}
          help="Manuell scouten oder Passiv-Scout (Skill). Findet NPCs für Stellen und seltene Vorstandskandidaten."
        />
        {!manualUnlocked ? (
          <>
            <p className="mt-2 text-xs text-emerald-200/65">
              Gesperrt. Zuerst Tier-0-Skill{' '}
              <span className="text-amber-300">Büro → Mitglieder-Scouting (manuell)</span> – sonst
              Hardlock vor dem 2. CSC.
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
            <p className="mt-2 text-xs text-emerald-200/65">
              Manuell · CD {(RATES.manualScoutCooldownMs / 60_000).toFixed(0)} Min · Chance ~
              {Math.round(manualChance * 100)} % · Slots {usedSlots}/{totalSlots}
              {shadyOwned.includes('scout_radar') ? ' · Radar' : ''}
            </p>
            <button
              type="button"
              className="btn btn-primary mt-3 text-sm"
              disabled={manualCd > 0 || slotsFull}
              onClick={() => manualScout()}
            >
              {slotsFull
                ? 'Slots voll'
                : manualCd > 0
                  ? `Scout in ${Math.ceil(manualCd / 1000)}s`
                  : 'Jetzt scouten'}
            </button>
            {passiveUnlocked ? (
              <p className="mt-2 text-[11px] text-sky-300/80">
                Passiv an · alle {(intervalMs / 60_000).toFixed(1)} Min · Chance ~
                {Math.round(chance * 100)} %
                {shadyOwned.includes('scout_tempo') ? ' · Tempo' : ''}
                {slotsFull
                  ? ' · pausiert (Slots voll)'
                  : nextIn > 0
                    ? ` · nächster Scan ~${Math.ceil(nextIn / 1000)}s`
                    : ' · Scan steht an…'}
              </p>
            ) : (
              <p className="mt-2 text-[11px] text-amber-200/75">
                Passiv-Scouting erst ab 1000 Mitgl. (Skill „Passiv-Scouting“). Bis dahin nur der
                Button.
              </p>
            )}
            {slotsFull && (
              <p className="mt-2 rounded border border-rose-900/50 bg-rose-950/30 px-2 py-1.5 text-[11px] text-rose-200/90">
                Roster voll: Scout für diesen CSC pausiert. Idle wegschicken oder CSC wachsen lassen
                (mehr Slots).
              </p>
            )}
            <div className="mt-3 rounded border border-sky-900/40 bg-[#071018] px-2 py-2 text-[11px] text-sky-100/80">
              <div className="font-display text-xs font-bold text-sky-200">Kandidat-Jagd</div>
              <p className="mt-1">
                {scoutLifetime.attempts} Versuche · {scoutLifetime.finds} Treffer ·{' '}
                <span className="text-pink-300">{scoutLifetime.kandidaten} Kandidaten</span>
                {scoutLifetime.blocked > 0 ? ` · ${scoutLifetime.blocked}× Slots voll` : ''}
              </p>
              {scoutHistory.length > 0 && (
                <ul className="mt-2 max-h-28 space-y-1 overflow-y-auto text-[10px] text-emerald-200/65">
                  {scoutHistory.slice(0, 8).map((h) => (
                    <li key={`${h.ts}-${h.name ?? h.result}`}>
                      {new Date(h.ts).toLocaleTimeString('de-DE', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      · {h.source === 'manual' ? 'Manuell' : 'Passiv'} ·{' '}
                      {h.result === 'hit'
                        ? `${h.name}${h.kandidat ? ' ★Kandidat' : ''}`
                        : h.result === 'blocked'
                          ? 'Slots voll'
                          : 'kein Treffer'}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>

      <div className="card border-pink-900/40 p-4">
        <h3 className="font-display font-bold text-pink-200">Vorstandskandidaten</h3>
        <p className="mt-1 text-xs text-emerald-200/65">
          Frei: {kandidaten.length}. Seltenes Scout-Trait (~
          {(RATES.vorstandKandidatChance * 100).toFixed(0)} %) – nur die dürfen einen{' '}
          <em>neuen</em> CSC gründen. Viele NPCs mit Linientreue ≥{RATES.vorstandMinLinientreue}{' '}
          sind nur „geeignet“ für bestehende Clubs (Button „Als Vorstand einsetzen“) – das ist
          kein Gründungs-Trait.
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
            {manualUnlocked
              ? 'Noch keiner – weiter scouten. Geeignet ≠ Kandidat.'
              : 'Zuerst manuelles Scouting im Skilltree freischalten.'}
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
            Caps gelten pro CSC. Vorstandskandidaten bleiben Idle. Anderen Club in der Slot-Tabelle
            fokussieren, um dessen Idle zuzuweisen.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {NPC_ROLES.filter((r) => r.id !== 'vorstand').map((r) => {
              const used = activeClub
                ? roleUsedOnCsc(npcs, r.id, activeClub.id)
                : 0
              const full = used >= r.maxSlots
              return (
                <button
                  key={r.id}
                  type="button"
                  className="btn btn-primary text-[10px] px-2 py-1"
                  disabled={full}
                  title={full ? `${r.label} voll (${r.maxSlots}/CSC)` : undefined}
                  onClick={() => bulkAssignIdle(r.id as NpcRole)}
                >
                  Idle → {r.shortLabel} ({used}/{r.maxSlots})
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="grid gap-2 md:grid-cols-2">
        {clubNpcs.length === 0 && (
          <div className="card col-span-full p-6 text-center text-sm text-emerald-200/40">
            {manualUnlocked
              ? `Keine NPCs bei ${activeClub?.name ?? 'diesem CSC'}. Manuell scouten füllt Slots.`
              : 'Skilltree → Büro → Mitglieder-Scouting (manuell).'}
          </div>
        )}
        {clubNpcs.map((n) => {
          const kandidat = isVorstandKandidat(n)
          const geeignet = !kandidat && isVorstandSuitable(n)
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
                    {' · kein Lohn'}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {kandidat && !isVorstand && (
                    <span className="rounded border border-pink-600 px-1.5 py-0.5 text-[9px] text-pink-200">
                      Vorstandskandidat
                    </span>
                  )}
                  {geeignet && n.role === 'idle' && (
                    <span
                      className="rounded border border-emerald-700/60 px-1.5 py-0.5 text-[9px] text-emerald-300/80"
                      title="Kann bestehenden CSC leiten – nicht neu gründen"
                    >
                      Geeignet (kein Gründer)
                    </span>
                  )}
                </div>
              </div>
              <div className="mt-3 space-y-1.5">
                <StatBar label="Körperlich" value={n.koerperlich} color="#34d399" />
                <StatBar label="Intelligenz" value={n.geistig} color="#38bdf8" />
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
                    → {r.shortLabel}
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
                        (kandidat
                          ? 'Bestehenden CSC leiten (gründen → Expansion). '
                          : 'Nur bestehender CSC – kein Gründer-Trait. ') +
                        (activeClub.manager === 'player'
                          ? `Starter: ${formatEuro(Math.floor(RATES.cscLoyalCost * 0.5))}`
                          : formatEuro(RATES.cscLoyalCost))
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
                    title="Neuen CSC gründen (braucht dieses Trait)"
                  >
                    CSC gründen…
                  </button>
                )}
                {confirmDismissId === n.id ? (
                  <div className="flex w-full flex-col gap-1 rounded border border-rose-900/50 bg-rose-950/40 px-2 py-1.5 sm:w-auto">
                    <p className="text-[10px] text-rose-100/85">
                      {n.name} wirklich raus? Kein Geld (Ehrenamt) – nur StA +
                      {RATES.scoutDismissVerdachtHit}, Vertrauen −{RATES.scoutDismissTrustHit}.
                      Stammtisch erfährt eine Zufallsgeschichte.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        className="btn btn-danger text-[10px] px-2 py-1"
                        onClick={() => {
                          dismissNpc(n.id)
                          setConfirmDismissId(null)
                        }}
                      >
                        Ja, wegschicken
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost text-[10px] px-2 py-1"
                        onClick={() => setConfirmDismissId(null)}
                      >
                        Abbrechen
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-danger text-[10px] px-2 py-1"
                    title={`StA +${RATES.scoutDismissVerdachtHit} · Vertr. −${RATES.scoutDismissTrustHit} · keine Abfindung`}
                    onClick={() => setConfirmDismissId(n.id)}
                  >
                    Wegschicken…
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="card p-4">
        <SectionTitle
          title="Schein-Verträge"
          help="Einstellen kostet einmalig · danach Monatslöhne aus der Vereinskasse. Kündigen stoppt den Lohn (Einstellgebühr weg). Bilanz: Hover auf die Vereinskasse."
        />
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {contractStaff.map((def) => {
            const id = def.id as StaffId
            const owned = staff[id]
            const cost = staffCost(def, owned)
            const maxed = owned >= def.max
            const blocked = def.id === 'anwalt' && lawyerQuit
            const monthly = owned * def.wageMonat
            const canPay =
              def.id === 'verteidiger'
                ? vereinKasse >= cost || privatVermoegen >= cost
                : vereinKasse >= cost
            return (
              <div key={def.id} className="rounded-lg border border-emerald-900/40 bg-[#0a1210] p-3">
                <div className="font-display text-sm font-bold text-emerald-100">{def.name}</div>
                <p className="mt-1 text-[10px] text-emerald-200/50">{def.description}</p>
                <p className="mt-1 text-[10px] text-emerald-600">
                  {owned}/{def.max} · Einstellen {formatEuro(cost)}
                </p>
                <p className="text-[10px] text-amber-200/80">
                  Lohn {formatEuro(def.wageMonat)}/Mon
                  {owned > 0 ? ` · läuft ${formatEuro(monthly)}/Mon` : ''}
                </p>
                <div className="mt-2 flex flex-col gap-1.5">
                  <button
                    type="button"
                    className={`btn w-full text-xs ${def.id === 'inkasso' ? 'btn-gold' : 'btn-primary'}`}
                    disabled={maxed || blocked || !canPay}
                    onClick={() => hireStaff(id)}
                  >
                    {blocked ? 'Mandat beendet' : maxed ? 'Maximum' : 'Einstellen'}
                  </button>
                  {owned > 0 &&
                    (confirmFireId === id ? (
                      <div className="rounded border border-rose-900/50 bg-rose-950/40 px-2 py-1.5">
                        <p className="text-[10px] text-rose-100/85">
                          1× {def.name} kündigen? −{formatEuro(def.wageMonat)}/Mon. Keine
                          Rückerstattung.
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1">
                          <button
                            type="button"
                            className="btn btn-danger text-[10px] px-2 py-1"
                            onClick={() => {
                              fireStaff(id)
                              setConfirmFireId(null)
                            }}
                          >
                            Ja, kündigen
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost text-[10px] px-2 py-1"
                            onClick={() => setConfirmFireId(null)}
                          >
                            Abbrechen
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-ghost w-full text-[10px] text-rose-200/80"
                        onClick={() => setConfirmFireId(id)}
                      >
                        Kündigen (−{formatEuro(def.wageMonat)}/Mon)
                      </button>
                    ))}
                </div>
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
