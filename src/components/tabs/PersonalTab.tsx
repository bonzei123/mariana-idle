import { useState } from 'react'
import {
  LAWYER_QUIT_SHADY_LEVEL,
  RATES,
  STAFF,
  formatEuro,
  staffCost,
  type StaffId,
} from '../../data/gameConfig'
import {
  NPC_ROLES,
  isVorstandSuitable,
  npcFitness,
  roleLabel,
  type NpcRole,
} from '../../data/npcConfig'
import { useGameStore } from '../../store/gameStore'

export function PersonalTab() {
  const staff = useGameStore((s) => s.staff)
  const npcs = useGameStore((s) => s.npcs)
  const cscs = useGameStore((s) => s.cscs)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const lawyerQuit = useGameStore((s) => s.lawyerQuit)
  const shadyLevel = useGameStore((s) => s.shadyLevel)
  const cooldowns = useGameStore((s) => s.cooldowns)
  const hireStaff = useGameStore((s) => s.hireStaff)
  const scoutMembers = useGameStore((s) => s.scoutMembers)
  const assignNpc = useGameStore((s) => s.assignNpc)
  const setCscManager = useGameStore((s) => s.setCscManager)
  const setTab = useGameStore((s) => s.setTab)

  const [appointFor, setAppointFor] = useState<string | null>(null)
  const [pickCsc, setPickCsc] = useState<string>('')

  const now = Date.now()
  const scoutCd = Math.max(0, (cooldowns.scout ?? 0) - now)
  const canScout =
    mitglieder >= RATES.scoutMinMitglieder &&
    vereinKasse >= RATES.scoutCost &&
    npcs.length < RATES.npcMaxRoster &&
    scoutCd <= 0

  let loyalCost = RATES.cscLoyalCost
  if (shadyOwned.includes('lead_loyal_train')) loyalCost *= 0.8
  if (shadyOwned.includes('lead_playbook')) loyalCost *= 0.75

  const openCscs = cscs.filter((c) => !c.isHq && c.manager !== 'loyal')
  const canAppointVorstand = openCscs.length > 0

  const vorstandKandidaten = npcs
    .filter((n) => n.role !== 'vorstand' && isVorstandSuitable(n))
    .sort((a, b) => npcFitness(b, 'vorstand') - npcFitness(a, 'vorstand'))

  const contractStaff = STAFF.filter((d) =>
    ['inkasso', 'anwalt', 'verteidiger'].includes(d.id),
  )

  const appoint = (npcId: string) => {
    const cscId = pickCsc || openCscs[0]?.id
    if (!cscId) return
    setCscManager(cscId, 'loyal', npcId)
    setAppointFor(null)
    setPickCsc('')
  }

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">
          Personal · Scout & Stellen
        </h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Scoute Mitglieder. Als Vorstand: hohe Linientreue schöpft mehr Privatvermögen, hoher Geist
          lässt die Filiale schneller wachsen. Arbeiter weist du dem aktiven Verein zu.
        </p>
        {lawyerQuit && (
          <div className="mt-3 rounded-lg border border-rose-900/50 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
            Der Vereins-Anwalt hat das Mandat niedergelegt (Shady-Level ≥ {LAWYER_QUIT_SHADY_LEVEL}).
          </div>
        )}
      </div>

      <div className="card border-pink-900/40 p-4">
        <h3 className="font-display font-bold text-pink-200">Filial-Vorstand</h3>
        <p className="mt-1 text-xs text-emerald-200/65">
          HQ brauchst du nicht. Offene Filialen: {openCscs.length}. Kandidaten (Linientreue ≥{' '}
          {RATES.vorstandMinLinientreue}): {vorstandKandidaten.length}.
        </p>
        {!canAppointVorstand && (
          <button
            type="button"
            className="btn btn-ghost mt-2 text-[10px]"
            onClick={() => setTab('expansion')}
          >
            Zuerst Filiale gründen
          </button>
        )}
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-emerald-100">Mitglieder-Scout</h3>
            <p className="text-xs text-emerald-200/55">
              Ab {RATES.scoutMinMitglieder} HQ-Mitgliedern · Roster {npcs.length}/{RATES.npcMaxRoster}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary text-sm"
            disabled={!canScout}
            onClick={() => scoutMembers()}
          >
            {scoutCd > 0
              ? `Scannen… ${(scoutCd / 1000).toFixed(1)}s`
              : `Scout (${formatEuro(RATES.scoutCost)})`}
          </button>
        </div>
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        {npcs.length === 0 && (
          <div className="card col-span-full p-6 text-center text-sm text-emerald-200/40">
            Noch keine NPCs. Scout starten (ab {RATES.scoutMinMitglieder} Mitgliedern).
          </div>
        )}
        {npcs.map((n) => {
          const suitable = isVorstandSuitable(n)
          const isVorstand = n.role === 'vorstand'
          const showAppoint = appointFor === n.id
          return (
            <div
              key={n.id}
              className={`card p-3 ${suitable ? 'border-pink-800/40' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-display font-bold text-emerald-100">{n.name}</div>
                  <div className="text-[10px] text-emerald-600">{roleLabel(n.role)}</div>
                </div>
                {suitable && !isVorstand && (
                  <span className="rounded border border-pink-700/50 px-1.5 py-0.5 text-[9px] text-pink-300">
                    Vorstand ok
                  </span>
                )}
              </div>
              <div className="mt-3 space-y-1.5">
                <StatBar label="Körperlich" value={n.koerperlich} color="#34d399" />
                <StatBar label="Geistig (Verein-Wachstum)" value={n.geistig} color="#38bdf8" />
                <StatBar label="Linientreue (Privat)" value={n.linientreue} color="#f472b6" />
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
                {suitable && !isVorstand && (
                  <button
                    type="button"
                    className="btn btn-haze text-[10px] px-2 py-1"
                    disabled={!canAppointVorstand}
                    onClick={() => {
                      setAppointFor(showAppoint ? null : n.id)
                      setPickCsc(openCscs[0]?.id ?? '')
                    }}
                  >
                    Als Vorstand
                  </button>
                )}
                {n.role !== 'idle' && n.role !== 'vorstand' && (
                  <button
                    type="button"
                    className="btn btn-danger text-[10px] px-2 py-1"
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
              </div>
              {showAppoint && canAppointVorstand && (
                <div className="mt-3 space-y-2 rounded-lg border border-pink-900/40 bg-pink-950/20 p-2">
                  <select
                    className="w-full rounded border border-pink-900/50 bg-[#0a1210] px-2 py-1.5 text-xs text-emerald-100"
                    value={pickCsc}
                    onChange={(e) => setPickCsc(e.target.value)}
                  >
                    {openCscs.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                        {c.manager === 'ki' ? ' (ersetzt KI)' : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-primary w-full text-xs"
                    disabled={
                      !pickCsc ||
                      (privatVermoegen < loyalCost && vereinKasse + 8000 < loyalCost)
                    }
                    onClick={() => appoint(n.id)}
                  >
                    Einsetzen ({formatEuro(loyalCost)})
                  </button>
                </div>
              )}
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
