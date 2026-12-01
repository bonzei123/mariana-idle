import { useState } from 'react'
import {
  MAX_VEREINE,
  RATES,
  formatEuro,
  type CscManager,
} from '../../data/gameConfig'
import { isVorstandSuitable, npcFitness } from '../../data/npcConfig'
import { useGameStore } from '../../store/gameStore'

export function ExpansionTab() {
  const cscs = useGameStore((s) => s.cscs)
  const npcs = useGameStore((s) => s.npcs)
  const strukturPunkte = useGameStore((s) => s.strukturPunkte)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const foundBranch = useGameStore((s) => s.foundBranch)
  const hireStrohmann = useGameStore((s) => s.hireStrohmann)
  const setCscManager = useGameStore((s) => s.setCscManager)
  const setTab = useGameStore((s) => s.setTab)

  const [npcPick, setNpcPick] = useState<Record<string, string>>({})

  const total = cscs.length
  const roomLeft = MAX_VEREINE - total

  const canFound =
    roomLeft > 0 &&
    vereinKasse >= RATES.branchFoundCost &&
    strukturPunkte >= RATES.branchStrukturCost

  const strohmannReady =
    shadyOwned.includes('strohmann_skill') || shadyOwned.includes('kontovollmacht')

  const leadReady = shadyOwned.includes('lead_playbook')
  const kiReady = shadyOwned.includes('lead_ki_core')

  const loyalCost = shadyOwned.includes('lead_loyal_train')
    ? RATES.cscLoyalCost * 0.8
    : RATES.cscLoyalCost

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
          Jeder lokale Verein ist gleich: gründen, optional Strohmann, optional Vorstand oder KI.
          Kein zweiter Verein-Typ.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded border border-emerald-800 px-2 py-1 text-emerald-200">
            {total}/{MAX_VEREINE} Vereine
          </span>
          <span className="rounded border border-pink-800 px-2 py-1 text-pink-300">
            {freeVorstand.length} Vorstandskandidaten
          </span>
          <span className="rounded border border-emerald-800 px-2 py-1">
            Struktur-Punkte: {strukturPunkte}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-primary mt-3 text-sm"
          disabled={!canFound}
          onClick={() => foundBranch()}
        >
          Verein gründen ({formatEuro(RATES.branchFoundCost)} + {RATES.branchStrukturCost} SP)
        </button>
      </div>

      {!leadReady && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-pink-900/40 bg-pink-950/20 p-3 text-xs text-pink-200/80">
          <span>
            Menschlichen Vorstand einsetzen: Skilltree · Pfad E · Vorstands-Playbook. KI: KI-Agent
            Core.
          </span>
          <button type="button" className="btn btn-ghost text-[10px]" onClick={() => setTab('shady')}>
            Zum Skilltree
          </button>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {cscs.length === 0 && (
          <div className="card col-span-full p-6 text-center text-sm text-emerald-200/40">
            Noch keine Vereine. Oben gründen.
          </div>
        )}
        {cscs.map((c) => {
          const assigned = npcs.find((n) => n.id === c.managerNpcId)
          const selectedId = npcPick[c.id] || freeVorstand[0]?.id || ''
          const selected = freeVorstand.find((n) => n.id === selectedId) ?? freeVorstand[0]
          return (
            <div key={c.id} className="card border-emerald-900/40 p-3">
              <div className="font-display font-bold text-emerald-100">{c.name}</div>
              <div className="text-[10px] text-emerald-600">{c.region} · Verein</div>
              <div className="mt-2 text-xs text-emerald-200/70">Mitglieder: {c.members}</div>
              <div className="mt-1 space-y-0.5 text-xs">
                {c.hasStrohmann ? (
                  <div className="text-purple-300">Strohmann aktiv</div>
                ) : (
                  <div className="text-emerald-600">Kein Strohmann</div>
                )}
                {c.manager === 'loyal' && assigned && (
                  <div className="text-pink-300">
                    Vorstand: {assigned.name} (L{assigned.linientreue}/G{assigned.geistig})
                  </div>
                )}
                {c.manager === 'ki' && <div className="text-sky-300">KI-Agent aktiv</div>}
                {c.manager === 'none' && (
                  <div className="text-emerald-600">Kein Vorstand – läuft trotzdem</div>
                )}
              </div>

              {!c.hasStrohmann && (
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

              {leadReady && (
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
                          {n.name} · Fit {npcFitness(n, 'vorstand')}
                          {n.role !== 'idle' ? ` (${n.role})` : ''}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost text-xs"
                    disabled={
                      !selected ||
                      c.manager === 'loyal' ||
                      (privatVermoegen < loyalCost && vereinKasse < loyalCost)
                    }
                    onClick={() => selected && setCscManager(c.id, 'loyal', selected.id)}
                  >
                    {c.manager === 'loyal'
                      ? 'Vorstand sitzt'
                      : selected
                        ? `Vorstand: ${selected.name} (${formatEuro(loyalCost)})`
                        : 'Kein tauglicher Kandidat'}
                  </button>
                  {c.manager === 'loyal' && (
                    <button
                      type="button"
                      className="btn btn-danger text-xs"
                      onClick={() => setCscManager(c.id, 'none')}
                    >
                      Vorstand ablösen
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
