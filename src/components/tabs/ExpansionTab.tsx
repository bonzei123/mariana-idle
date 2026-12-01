import { useState } from 'react'
import {
  MAX_VEREINE,
  RATES,
  formatEuro,
  type CscManager,
} from '../../data/gameConfig'
import { RIVAL_RATES } from '../../data/systemsConfig'
import { isVorstandSuitable, npcFitness } from '../../data/npcConfig'
import { useGameStore } from '../../store/gameStore'
import { clubCanOperate } from '../../store/vereinLogic'

export function ExpansionTab() {
  const cscs = useGameStore((s) => s.cscs)
  const npcs = useGameStore((s) => s.npcs)
  const strukturPunkte = useGameStore((s) => s.strukturPunkte)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const activeCscId = useGameStore((s) => s.activeCscId)
  const foundBranch = useGameStore((s) => s.foundBranch)
  const hireStrohmann = useGameStore((s) => s.hireStrohmann)
  const setCscManager = useGameStore((s) => s.setCscManager)
  const setActiveCsc = useGameStore((s) => s.setActiveCsc)
  const setTab = useGameStore((s) => s.setTab)
  const rivals = useGameStore((s) => s.rivals)
  const fightRival = useGameStore((s) => s.fightRival)

  const [npcPick, setNpcPick] = useState<Record<string, string>>({})

  const total = cscs.length
  const canFound =
    total < MAX_VEREINE &&
    vereinKasse >= RATES.branchFoundCost &&
    strukturPunkte >= RATES.branchStrukturCost

  const strohmannReady =
    shadyOwned.includes('strohmann_skill') || shadyOwned.includes('kontovollmacht')
  const kiReady = shadyOwned.includes('lead_ki_core')

  let loyalCost = RATES.cscLoyalCost
  if (shadyOwned.includes('lead_loyal_train')) loyalCost *= 0.8
  if (shadyOwned.includes('lead_playbook')) loyalCost *= 0.75

  const freeVorstand = npcs
    .filter((n) => n.role !== 'vorstand' && isVorstandSuitable(n))
    .sort((a, b) => npcFitness(b, 'vorstand') - npcFitness(a, 'vorstand'))

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">
          Expansion · bis {MAX_VEREINE} Vereine
        </h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Der erste Verein bist du. Jede weitere Filiale startet gesperrt, bis ein Vorstand (oder KI)
          sitzt – erst dann Akquise und Anbau.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded border border-emerald-800 px-2 py-1 text-emerald-200">
            {total}/{MAX_VEREINE}
          </span>
          <span className="rounded border border-pink-800 px-2 py-1 text-pink-300">
            {freeVorstand.length} Kandidaten
          </span>
          <span className="rounded border border-emerald-800 px-2 py-1">SP: {strukturPunkte}</span>
        </div>
        <button
          type="button"
          className="btn btn-primary mt-3 text-sm"
          disabled={!canFound}
          onClick={() => foundBranch()}
        >
          Filiale gründen ({formatEuro(RATES.branchFoundCost)} + {RATES.branchStrukturCost} SP)
        </button>
        {freeVorstand.length === 0 && (
          <button
            type="button"
            className="btn btn-ghost mt-2 text-xs"
            onClick={() => setTab('personal')}
          >
            Kandidaten scouten (Personal)
          </button>
        )}
      </div>

      {rivals.length > 0 && (
        <div className="card border-rose-900/40 p-4">
          <h3 className="font-display font-bold text-rose-200">Rivalen</h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {rivals.map((r) => (
              <div key={r.id} className="rounded border border-rose-900/40 bg-[#120a0a] p-2 text-xs">
                <div className="font-display text-rose-100">{r.name}</div>
                <div className="text-rose-200/60">
                  {r.cityHint} · Power {r.power}
                </div>
                <button
                  type="button"
                  className="btn btn-danger mt-2 w-full text-[10px]"
                  disabled={
                    vereinKasse < RIVAL_RATES.fightCost &&
                    privatVermoegen < RIVAL_RATES.fightCost
                  }
                  onClick={() => fightRival(r.id)}
                >
                  Abwerbung zurück ({formatEuro(RIVAL_RATES.fightCost)})
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {cscs.map((c) => {
          const assigned = npcs.find((n) => n.id === c.managerNpcId)
          const selectedId = npcPick[c.id] || freeVorstand[0]?.id || ''
          const selected = freeVorstand.find((n) => n.id === selectedId) ?? freeVorstand[0]
          const members = c.isHq ? mitglieder : c.members
          const operable = clubCanOperate(c)
          return (
            <div
              key={c.id}
              className={`card p-3 ${c.id === activeCscId ? 'border-emerald-600/60' : 'border-emerald-900/40'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-display font-bold text-emerald-100">{c.name}</div>
                  <div className="text-[10px] text-emerald-600">
                    {c.region} · {c.isHq ? 'HQ' : 'Filiale'}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost text-[10px] px-2 py-1"
                  onClick={() => setActiveCsc(c.id)}
                >
                  Öffnen
                </button>
              </div>
              <div className="mt-2 text-xs text-emerald-200/70">
                Mitglieder: {members.toLocaleString('de-DE')}
              </div>
              <div className="mt-1 space-y-0.5 text-xs">
                {c.isHq && <div className="text-emerald-300">Vorstand: du</div>}
                {c.hasStrohmann && <div className="text-purple-300">Strohmann aktiv</div>}
                {c.manager === 'loyal' && assigned && (
                  <div className="text-pink-300">
                    Vorstand: {assigned.name} (L{assigned.linientreue}/G{assigned.geistig})
                  </div>
                )}
                {c.manager === 'ki' && <div className="text-sky-300">KI-Agent</div>}
                {!c.isHq && c.manager === 'none' && (
                  <div className="text-amber-300">Gesperrt – Vorstand fehlt</div>
                )}
                {operable && !c.isHq && (
                  <div className="text-emerald-500">Operativ (Akquise/Anbau frei)</div>
                )}
              </div>

              {!c.isHq && !c.hasStrohmann && (
                <button
                  type="button"
                  className="btn btn-haze mt-3 w-full text-xs"
                  disabled={
                    !strohmannReady ||
                    (privatVermoegen < RATES.strohmannCost && vereinKasse < RATES.strohmannCost)
                  }
                  onClick={() => hireStrohmann(c.id)}
                >
                  Strohmann ({formatEuro(RATES.strohmannCost)})
                </button>
              )}

              {!c.isHq && (
                <div className="mt-3 flex flex-col gap-1.5">
                  {c.manager !== 'loyal' && freeVorstand.length > 0 && (
                    <select
                      className="w-full rounded border border-pink-900/40 bg-[#070d0a] px-2 py-1.5 text-[11px] text-emerald-100"
                      value={selected?.id ?? ''}
                      onChange={(e) =>
                        setNpcPick((prev) => ({ ...prev, [c.id]: e.target.value }))
                      }
                    >
                      {freeVorstand.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.name} · L{n.linientreue}/G{n.geistig}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary text-xs"
                    disabled={
                      !selected ||
                      c.manager === 'loyal' ||
                      (privatVermoegen < loyalCost && vereinKasse + 8000 < loyalCost)
                    }
                    onClick={() => selected && setCscManager(c.id, 'loyal', selected.id)}
                  >
                    {c.manager === 'loyal'
                      ? 'Vorstand sitzt'
                      : selected
                        ? `Vorstand einsetzen (${formatEuro(loyalCost)})`
                        : 'Kein Kandidat – scouten'}
                  </button>
                  {c.manager === 'loyal' && (
                    <button
                      type="button"
                      className="btn btn-danger text-xs"
                      onClick={() => setCscManager(c.id, 'none')}
                    >
                      Ablösen
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-haze text-xs"
                    disabled={
                      !kiReady ||
                      c.manager === 'ki' ||
                      (privatVermoegen < RATES.cscKiCost && vereinKasse < RATES.cscKiCost)
                    }
                    onClick={() => setCscManager(c.id, 'ki' as CscManager)}
                  >
                    KI-Agent ({formatEuro(RATES.cscKiCost)})
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
