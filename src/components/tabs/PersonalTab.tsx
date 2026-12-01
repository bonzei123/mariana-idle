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
  const mitglieder = useGameStore((s) => s.mitglieder)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const lawyerQuit = useGameStore((s) => s.lawyerQuit)
  const shadyLevel = useGameStore((s) => s.shadyLevel)
  const cooldowns = useGameStore((s) => s.cooldowns)
  const hireStaff = useGameStore((s) => s.hireStaff)
  const scoutMembers = useGameStore((s) => s.scoutMembers)
  const assignNpc = useGameStore((s) => s.assignNpc)

  const now = Date.now()
  const scoutCd = Math.max(0, (cooldowns.scout ?? 0) - now)
  const canScout =
    mitglieder >= RATES.scoutMinMitglieder &&
    vereinKasse >= RATES.scoutCost &&
    npcs.length < RATES.npcMaxRoster &&
    scoutCd <= 0

  const vorstandKandidaten = npcs
    .filter((n) => n.role === 'idle' && isVorstandSuitable(n))
    .sort((a, b) => npcFitness(b, 'vorstand') - npcFitness(a, 'vorstand'))

  const contractStaff = STAFF.filter((d) =>
    ['inkasso', 'anwalt', 'verteidiger'].includes(d.id),
  )

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">
          Personal · Mitglieder scannen
        </h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Geeignete Leute stecken in der Mitgliedschaft. Scoute NPCs mit Stats{' '}
          <span className="text-emerald-300">Körperlich</span>,{' '}
          <span className="text-sky-300">Geistig</span>,{' '}
          <span className="text-pink-300">Linientreue</span> – und setze sie auf Stellen.
          Fürs Vorstandsamt brauchst du eher linientreue, nicht zu schlaue Typen; sonst bleibt nur der
          KI-Agent.
        </p>
        {lawyerQuit && (
          <div className="mt-3 rounded-lg border border-rose-900/50 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
            Der Vereins-Anwalt hat das Mandat niedergelegt (Shady-Level ≥ {LAWYER_QUIT_SHADY_LEVEL}).
          </div>
        )}
        {!lawyerQuit && shadyLevel >= LAWYER_QUIT_SHADY_LEVEL - 1 && (
          <div className="mt-3 rounded-lg border border-amber-900/40 bg-amber-950/20 px-3 py-2 text-xs text-amber-200/80">
            Anwalt wirkt unruhig. Shady-Level {shadyLevel}/{LAWYER_QUIT_SHADY_LEVEL}…
          </div>
        )}
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-emerald-100">Mitglieder-Scout</h3>
            <p className="text-xs text-emerald-200/55">
              Ab {RATES.scoutMinMitglieder} Mitgliedern · Roster {npcs.length}/{RATES.npcMaxRoster}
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
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 text-[10px] text-emerald-500">
          {NPC_ROLES.map((r) => (
            <div key={r.id} className="rounded border border-emerald-900/40 px-2 py-1.5">
              <div className="font-display text-emerald-200">{r.label}</div>
              <div className="mt-0.5 text-emerald-200/50">{r.description}</div>
            </div>
          ))}
        </div>
        {vorstandKandidaten.length === 0 && npcs.length > 0 && (
          <div className="mt-3 rounded-lg border border-sky-900/40 bg-sky-950/20 px-3 py-2 text-xs text-sky-200/80">
            Kein geeigneter Vorstandskandidat (Linientreue ≥ 70, Geistig ≤ 45). Für CSCs musst du den
            KI-Agenten nehmen – oder weiter scannen.
          </div>
        )}
        {vorstandKandidaten.length > 0 && (
          <div className="mt-3 text-xs text-pink-300">
            {vorstandKandidaten.length} Vorstandskandidat(en) bereit (treu & nicht zu schlau).
          </div>
        )}
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        {npcs.length === 0 && (
          <div className="card col-span-full p-6 text-center text-sm text-emerald-200/40">
            Noch keine NPCs entdeckt. Scout starten.
          </div>
        )}
        {npcs.map((n) => {
          const suitable = isVorstandSuitable(n)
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
                {suitable && (
                  <span className="rounded border border-pink-700/50 px-1.5 py-0.5 text-[9px] text-pink-300">
                    Vorstand-tauglich
                  </span>
                )}
              </div>
              <div className="mt-3 space-y-1.5">
                <StatBar label="Körperlich" value={n.koerperlich} color="#34d399" />
                <StatBar label="Geistig" value={n.geistig} color="#38bdf8" />
                <StatBar label="Linientreue" value={n.linientreue} color="#f472b6" />
              </div>
              <div className="mt-2 flex flex-wrap gap-1 text-[9px] text-emerald-600">
                {NPC_ROLES.filter((r) => r.id !== 'vorstand').map((r) => (
                  <span key={r.id}>
                    {r.label}: {npcFitness(n, r.id)}
                  </span>
                ))}
                <span>Vorstand: {npcFitness(n, 'vorstand')}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {NPC_ROLES.filter((r) => r.id !== 'vorstand').map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className="btn btn-ghost text-[10px] px-2 py-1"
                    disabled={n.role === r.id}
                    onClick={() => assignNpc(n.id, r.id as NpcRole)}
                  >
                    → {r.label.split(' ')[0]}
                  </button>
                ))}
                {n.role !== 'idle' && n.role !== 'vorstand' && (
                  <button
                    type="button"
                    className="btn btn-danger text-[10px] px-2 py-1"
                    onClick={() => assignNpc(n.id, 'idle')}
                  >
                    Freistellen
                  </button>
                )}
                {n.role === 'vorstand' && (
                  <span className="text-[10px] text-pink-400 self-center">
                    Via Expansion einem CSC zuweisen / ablösen
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="card p-4">
        <h3 className="font-display font-bold text-emerald-100">Schein-Verträge (Büros)</h3>
        <p className="mt-1 text-xs text-emerald-200/55">
          Inkasso, Anwalt und Verteidigung bleiben klassische Verträge – nicht aus dem Stammtisch.
        </p>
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
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
    </div>
  )
}
