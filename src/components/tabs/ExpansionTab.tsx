import { useState } from 'react'
import {
  MAX_VEREINE,
  RATES,
  cscFoundCost,
  formatEuro,
  type CscManager,
} from '../../data/gameConfig'
import { isVorstandSuitable, npcFitness } from '../../data/npcConfig'
import { useGameStore } from '../../store/gameStore'

export function ExpansionTab() {
  const zweigvereine = useGameStore((s) => s.zweigvereine)
  const cscs = useGameStore((s) => s.cscs)
  const npcs = useGameStore((s) => s.npcs)
  const strukturPunkte = useGameStore((s) => s.strukturPunkte)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const foundBranch = useGameStore((s) => s.foundBranch)
  const hireStrohmann = useGameStore((s) => s.hireStrohmann)
  const foundCsc = useGameStore((s) => s.foundCsc)
  const upgradeToFranchise = useGameStore((s) => s.upgradeToFranchise)
  const setCscManager = useGameStore((s) => s.setCscManager)
  const setTab = useGameStore((s) => s.setTab)

  const [npcPick, setNpcPick] = useState<Record<string, string>>({})

  const total = zweigvereine.length + cscs.length
  const roomLeft = MAX_VEREINE - total

  const canFoundBranch =
    roomLeft > 0 &&
    vereinKasse >= RATES.branchFoundCost &&
    strukturPunkte >= RATES.branchStrukturCost

  const strohmannReady =
    shadyOwned.includes('strohmann_skill') || shadyOwned.includes('kontovollmacht')

  const franchiseReady = shadyOwned.includes('csc_franchise')
  const leadReady = shadyOwned.includes('lead_playbook')
  const kiReady = shadyOwned.includes('lead_ki_core')
  const nextCscCost = cscFoundCost(cscs.length)
  const canFoundCsc =
    franchiseReady &&
    roomLeft > 0 &&
    strukturPunkte >= RATES.cscStrukturCost &&
    (vereinKasse >= nextCscCost || privatVermoegen >= nextCscCost) &&
    (cscs.length > 0 || privatVermoegen >= RATES.cscUnlockPrivat)

  const upgradeCost = RATES.franchiseUpgradeCost
  const canUpgrade = (hasCash: boolean) =>
    franchiseReady &&
    strukturPunkte >= RATES.franchiseUpgradeStruktur &&
    hasCash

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
          Expansion · bis {MAX_VEREINE} CSCs
        </h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Frühe Vereine gründen ist günstig. Für einen menschlichen Vorstand: Franchise-Lizenz,
          Verein zum Franchise hochstufen (oder neu gründen), Vorstands-Playbook kaufen, dann
          Arbeiter zuweisen.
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
      </div>

      <div className="card p-4">
        <h3 className="font-display font-bold text-emerald-100">Verein gründen</h3>
        <p className="mt-1 text-xs text-emerald-200/55">
          Frühe Gründung (günstig). Optional später Strohmann oder Upgrade zum Franchise-CSC.
        </p>
        <button
          type="button"
          className="btn btn-primary mt-3 text-sm"
          disabled={!canFoundBranch}
          onClick={() => foundBranch()}
        >
          CSC / Zweig gründen ({formatEuro(RATES.branchFoundCost)} + {RATES.branchStrukturCost} SP)
        </button>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {zweigvereine.length === 0 && (
            <div className="col-span-full py-4 text-center text-sm text-emerald-200/40">
              Noch keine Vereine gegründet.
            </div>
          )}
          {zweigvereine.map((z) => {
            const cashOk =
              vereinKasse >= upgradeCost || privatVermoegen >= upgradeCost
            return (
              <div key={z.id} className="rounded-lg border border-emerald-900/40 bg-[#0a1210] p-3">
                <div className="font-display font-bold text-emerald-100">{z.name}</div>
                <div className="text-[10px] text-emerald-600">{z.region} · Frühphase</div>
                <div className="mt-2 text-xs text-emerald-200/70">Mitglieder: {z.members}</div>
                <div className="mt-1 text-xs">
                  {z.hasStrohmann ? (
                    <span className="text-purple-300">Strohmann aktiv</span>
                  ) : (
                    <span className="text-emerald-600">Kein Strohmann</span>
                  )}
                </div>
                {!z.hasStrohmann && (
                  <button
                    type="button"
                    className="btn btn-haze mt-3 w-full text-xs"
                    disabled={
                      !strohmannReady ||
                      (privatVermoegen < RATES.strohmannCost && vereinKasse < RATES.strohmannCost)
                    }
                    onClick={() => hireStrohmann(z.id)}
                  >
                    Strohmann ({formatEuro(RATES.strohmannCost)})
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary mt-2 w-full text-xs"
                  disabled={!canUpgrade(cashOk)}
                  title={
                    !franchiseReady
                      ? 'Skilltree: CSC-Franchise-Lizenz'
                      : `+${RATES.franchiseUpgradeStruktur} SP`
                  }
                  onClick={() => upgradeToFranchise(z.id)}
                >
                  {!franchiseReady
                    ? 'Franchise-Lizenz fehlt'
                    : `Zum Franchise (${formatEuro(upgradeCost)} + ${RATES.franchiseUpgradeStruktur} SP)`}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <div className="card border-sky-900/40 p-4">
        <h3 className="font-display font-bold text-sky-300">Franchise-Vereine (Vorstand / KI)</h3>
        {!franchiseReady ? (
          <p className="mt-2 text-xs text-emerald-200/55">
            Freischaltung: Skilltree → CSC-Franchise-Lizenz. Dann Upgrade oben oder neue Gründung.
          </p>
        ) : (
          <>
            <button
              type="button"
              className="btn btn-primary mt-3 text-sm"
              disabled={!canFoundCsc}
              onClick={() => foundCsc()}
            >
              Weiteren CSC gründen ({formatEuro(nextCscCost)} + {RATES.cscStrukturCost} SP)
            </button>
            {cscs.length === 0 && privatVermoegen < RATES.cscUnlockPrivat && (
              <p className="mt-2 text-[10px] text-amber-400/80">
                Noch {formatEuro(RATES.cscUnlockPrivat - privatVermoegen)} Privatvermögen bis zur
                ersten Franchise-Neugründung – oder einen frühen Verein upgraden.
              </p>
            )}
          </>
        )}

        {!leadReady && franchiseReady && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-pink-900/40 bg-pink-950/20 p-2 text-xs text-pink-200/80">
            <span>
              Vorstand einsetzen braucht Pfad E · Vorstands-Playbook. Kandidaten: Personal scannen.
            </span>
            <button type="button" className="btn btn-ghost text-[10px]" onClick={() => setTab('shady')}>
              Zum Skilltree
            </button>
          </div>
        )}

        <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {franchiseReady && cscs.length === 0 && (
            <div className="col-span-full py-4 text-center text-sm text-sky-200/40">
              Noch keine Franchise-CSCs – upgraden oder neu gründen.
            </div>
          )}
          {cscs.map((c) => {
            const assigned = npcs.find((n) => n.id === c.managerNpcId)
            const selectedId = npcPick[c.id] || freeVorstand[0]?.id || ''
            const selected = freeVorstand.find((n) => n.id === selectedId) ?? freeVorstand[0]
            return (
              <div key={c.id} className="rounded-lg border border-sky-900/40 bg-[#0a1210] p-3">
                <div className="font-display font-bold text-emerald-100">{c.name}</div>
                <div className="text-[10px] text-emerald-600">{c.region} · Franchise-CSC</div>
                <div className="mt-2 text-xs text-emerald-200/70">Mitglieder: {c.members}</div>
                <div className="mt-1 text-xs">
                  {c.manager === 'loyal' && assigned && (
                    <span className="text-pink-300">
                      Vorstand: {assigned.name} (L{assigned.linientreue}/G{assigned.geistig})
                    </span>
                  )}
                  {c.manager === 'ki' && <span className="text-sky-300">KI-Agent aktiv</span>}
                  {c.manager === 'none' && (
                    <span className="text-emerald-600">Ungeführt – Ineffizient</span>
                  )}
                </div>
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
                          ? `Linientreu: ${selected.name} (${formatEuro(loyalCost)})`
                          : 'Kein treuer/dummer Kandidat'}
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
                      KI-Agent Fallback ({formatEuro(RATES.cscKiCost)})
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
