import { LAWYER_QUIT_SHADY_LEVEL, STAFF, formatEuro, staffCost, type StaffId } from '../../data/gameConfig'
import { useGameStore } from '../../store/gameStore'

export function PersonalTab() {
  const staff = useGameStore((s) => s.staff)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const lawyerQuit = useGameStore((s) => s.lawyerQuit)
  const shadyLevel = useGameStore((s) => s.shadyLevel)
  const hireStaff = useGameStore((s) => s.hireStaff)

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">Personal & Schein-Verträge</h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Löhne fließen aus der Vereinskasse. Inkasso und Verteidigung dienen dem Privatvermögen.
        </p>
        {lawyerQuit && (
          <div className="mt-3 rounded-lg border border-rose-900/50 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
            Der Vereins-Anwalt hat das Mandat niedergelegt (Shady-Level ≥ {LAWYER_QUIT_SHADY_LEVEL}).
            Strafverteidiger erforderlich.
          </div>
        )}
        {!lawyerQuit && shadyLevel >= LAWYER_QUIT_SHADY_LEVEL - 1 && (
          <div className="mt-3 rounded-lg border border-amber-900/40 bg-amber-950/20 px-3 py-2 text-xs text-amber-200/80">
            Anwalt wirkt unruhig. Shady-Level {shadyLevel}/{LAWYER_QUIT_SHADY_LEVEL}…
          </div>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {STAFF.map((def) => {
          const owned = staff[def.id as StaffId]
          const cost = staffCost(def, owned)
          const maxed = owned >= def.max
          const blocked = def.id === 'anwalt' && lawyerQuit
          const canPay =
            def.id === 'verteidiger'
              ? vereinKasse >= cost || privatVermoegen >= cost
              : vereinKasse >= cost

          return (
            <div key={def.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-emerald-100">{def.name}</h3>
                  <p className="mt-1 text-xs text-emerald-200/55">{def.description}</p>
                </div>
                <div className="rounded border border-emerald-800 px-2 py-1 text-xs text-emerald-300">
                  {owned}/{def.max}
                </div>
              </div>
              <p className="mt-2 text-[10px] text-emerald-600">
                Lohn {formatEuro(def.wageMonat)}/Monat · nächste Einstellung {formatEuro(cost)}
              </p>
              <button
                type="button"
                className={`btn mt-3 w-full text-sm ${def.id === 'inkasso' ? 'btn-gold' : 'btn-primary'}`}
                disabled={maxed || blocked || !canPay}
                onClick={() => hireStaff(def.id as StaffId)}
              >
                {blocked
                  ? 'Mandat beendet'
                  : maxed
                    ? 'Maximum'
                    : `Einstellen (${formatEuro(cost)})`}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
