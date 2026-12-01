import { MAX_ZWEIGVEREINE, RATES, formatEuro } from '../../data/gameConfig'
import { useGameStore } from '../../store/gameStore'

export function ExpansionTab() {
  const zweigvereine = useGameStore((s) => s.zweigvereine)
  const strukturPunkte = useGameStore((s) => s.strukturPunkte)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const foundBranch = useGameStore((s) => s.foundBranch)
  const hireStrohmann = useGameStore((s) => s.hireStrohmann)

  const canFound =
    zweigvereine.length < MAX_ZWEIGVEREINE &&
    vereinKasse >= RATES.branchFoundCost &&
    strukturPunkte >= RATES.branchStrukturCost

  const strohmannReady =
    shadyOwned.includes('strohmann_skill') || shadyOwned.includes('kontovollmacht')

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">
          Expansion · bis {MAX_ZWEIGVEREINE} Zweigvereine
        </h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Lokale Vereine, Strohmann-Vorstände, Cashflow nach oben. Haftung bleibt unten.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded border border-emerald-800 px-2 py-1">
            {zweigvereine.length}/{MAX_ZWEIGVEREINE} Zweigvereine
          </span>
          <span className="rounded border border-emerald-800 px-2 py-1">
            Struktur-Punkte: {strukturPunkte}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-primary mt-4 text-sm"
          disabled={!canFound}
          onClick={() => foundBranch()}
        >
          Zweigverein gründen ({formatEuro(RATES.branchFoundCost)} + {RATES.branchStrukturCost} SP)
        </button>
      </div>

      {!strohmannReady && (
        <div className="card border-purple-900/40 p-3 text-xs text-purple-200/80">
          Tipp: Im Firmengeflecht „Strohmann-Vorstand“ oder „Kontovollmacht“ freischalten, um lokale
          Manager effizient einzusetzen.
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {zweigvereine.length === 0 && (
          <div className="card col-span-full p-6 text-center text-sm text-emerald-200/40">
            Noch keine Zweigvereine. Satzungs-Trickserei für Struktur-Punkte, dann gründen.
          </div>
        )}
        {zweigvereine.map((z) => (
          <div key={z.id} className="card p-3">
            <div className="font-display font-bold text-emerald-100">{z.name}</div>
            <div className="text-[10px] text-emerald-600">{z.region}</div>
            <div className="mt-2 text-xs text-emerald-200/70">
              Lokale Mitglieder: {z.members}
            </div>
            <div className="mt-1 text-xs">
              {z.hasStrohmann ? (
                <span className="text-purple-300">Strohmann aktiv · Haftung lokal</span>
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
          </div>
        ))}
      </div>
    </div>
  )
}
