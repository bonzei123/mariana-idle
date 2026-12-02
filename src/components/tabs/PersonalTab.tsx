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
  isVorstandKandidat,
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
  const setCscManager = useGameStore((s) => s.setCscManager)
  const setTab = useGameStore((s) => s.setTab)

  const now = Date.now()
  const scoutCd = Math.max(0, (cooldowns.scout ?? 0) - now)
  const canScout =
    mitglieder >= RATES.scoutMinMitglieder &&
    vereinKasse >= RATES.scoutCost &&
    npcs.length < RATES.npcMaxRoster &&
    scoutCd <= 0

  const kandidaten = npcs.filter((n) => n.role === 'idle' && isVorstandKandidat(n))

  const contractStaff = STAFF.filter((d) =>
    ['inkasso', 'anwalt', 'verteidiger'].includes(d.id),
  )

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">Personal · Scout</h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Scouten dauert – und der Trait <span className="text-pink-300">Vorstandskandidat</span> ist
          selten (~{(RATES.vorstandKandidatChance * 100).toFixed(0)} %). Nur damit kannst du einen
          weiteren CSC gründen. Arbeiter werden dem fokussierten CSC zugewiesen.
        </p>
      </div>

      <div className="card border-pink-900/40 p-4">
        <h3 className="font-display font-bold text-pink-200">Vorstandskandidaten</h3>
        <p className="mt-1 text-xs text-emerald-200/65">
          Frei verfügbar: {kandidaten.length}. Für neuen CSC → Expansion.
        </p>
        {kandidaten.length > 0 ? (
          <ul className="mt-2 space-y-1 text-xs text-pink-200/80">
            {kandidaten.map((n) => (
              <li key={n.id}>
                {n.name} · L{n.linientreue} / G{n.geistig} / K{n.koerperlich}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[11px] text-amber-200/70">Noch keiner – weiter scouten.</p>
        )}
        <button
          type="button"
          className="btn btn-ghost mt-2 text-[10px]"
          onClick={() => setTab('expansion')}
        >
          Zur Expansion
        </button>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-emerald-100">Mitglieder-Scout</h3>
            <p className="text-xs text-emerald-200/55">
              Ab {RATES.scoutMinMitglieder} Mitgl. · Roster {npcs.length}/{RATES.npcMaxRoster} · CD{' '}
              {(RATES.scoutCooldownMs / 1000).toFixed(0)}s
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
        {scoutCd > 0 && (
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-950">
            <div
              className="h-full bg-emerald-500/60"
              style={{ width: `${(1 - scoutCd / RATES.scoutCooldownMs) * 100}%` }}
            />
          </div>
        )}
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        {npcs.length === 0 && (
          <div className="card col-span-full p-6 text-center text-sm text-emerald-200/40">
            Noch keine NPCs. Scout starten.
          </div>
        )}
        {npcs.map((n) => {
          const kandidat = isVorstandKandidat(n)
          const isVorstand = n.role === 'vorstand'
          return (
            <div
              key={n.id}
              className={`card p-3 ${kandidat ? 'border-pink-800/50' : ''}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-display font-bold text-emerald-100">{n.name}</div>
                  <div className="text-[10px] text-emerald-600">{roleLabel(n.role)}</div>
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
                {kandidat && n.role === 'idle' && (
                  <button
                    type="button"
                    className="btn btn-haze text-[10px] px-2 py-1"
                    onClick={() => setTab('expansion')}
                  >
                    CSC gründen…
                  </button>
                )}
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
