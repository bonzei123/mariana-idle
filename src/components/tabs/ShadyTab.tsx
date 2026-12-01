import {
  SHADY_PATH_LABELS,
  SHADY_UPGRADES,
  formatEuro,
  type ShadyPath,
} from '../../data/gameConfig'
import { BLACKBOX_RATES } from '../../data/systemsConfig'
import { getSiphonPreview, useGameStore } from '../../store/gameStore'
import { GmbHBriefcase } from '../CannabisIcons'

export function ShadyTab() {
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const shadyLevel = useGameStore((s) => s.shadyLevel)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const blackboxMonthsLeft = useGameStore((s) => s.blackboxMonthsLeft)
  const buyShady = useGameStore((s) => s.buyShady)
  const activateBlackbox = useGameStore((s) => s.activateBlackbox)
  const siphonPreview = useGameStore((s) => getSiphonPreview(s))

  const paths: ShadyPath[] = ['a', 'b', 'c', 'd', 'e']

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <GmbHBriefcase size={44} />
          <div>
            <h2 className="font-display text-lg font-bold text-amber-300">
              Shady Skilltree & GmbH-Geflecht
            </h2>
            <p className="mt-1 text-sm text-emerald-200/60">
              Fünf Pfade: GmbH, Melken, Verschleierung, Malta Holding, Leadership (Loyal/KI).
            </p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-xs">
          <span className="rounded border border-amber-800/50 bg-amber-950/30 px-2 py-1 text-amber-300">
            Shady-Level {shadyLevel}
          </span>
          <span className="rounded border border-emerald-800 px-2 py-1 text-emerald-300">
            {siphonPreview}
          </span>
          <span className="rounded border border-amber-700/40 px-2 py-1 text-amber-400">
            Privat {formatEuro(privatVermoegen)}
          </span>
          <span className="rounded border border-sky-800/50 px-2 py-1 text-sky-300">
            5 Pfade · {['a', 'b', 'c', 'd', 'e'].length} Bäume
          </span>
        </div>
        {shadyOwned.includes(BLACKBOX_RATES.upgradeId) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded border border-purple-900/40 bg-purple-950/20 px-3 py-2 text-xs text-purple-100">
            <span>
              Blackbox:{' '}
              {blackboxMonthsLeft > 0
                ? `aktiv · ${blackboxMonthsLeft} Monat(e)`
                : 'bereit'}
            </span>
            <button
              type="button"
              className="btn btn-haze text-[10px]"
              disabled={
                blackboxMonthsLeft > 0 ||
                (privatVermoegen < BLACKBOX_RATES.reactivationCost &&
                  vereinKasse < BLACKBOX_RATES.reactivationCost)
              }
              onClick={() => activateBlackbox()}
            >
              Aktivieren ({formatEuro(BLACKBOX_RATES.reactivationCost)})
            </button>
          </div>
        )}
      </div>

      {paths.map((path) => {
        const meta = SHADY_PATH_LABELS[path]
        const upgrades = SHADY_UPGRADES.filter((u) => u.path === path)
        return (
          <div key={path} className="card p-4">
            <h3 className="font-display font-bold" style={{ color: meta.color }}>
              {meta.title}
            </h3>
            <div className="mt-3 grid gap-2">
              {upgrades.map((up, idx) => {
                const owned = shadyOwned.includes(up.id)
                const reqOk = !up.requires || up.requires.every((r) => shadyOwned.includes(r))
                const canPay = vereinKasse >= up.cost || privatVermoegen >= up.cost
                return (
                  <div key={up.id} className="relative">
                    {idx > 0 && (
                      <div
                        className="absolute -top-2 left-6 h-2 w-0.5"
                        style={{ background: meta.color, opacity: 0.4 }}
                      />
                    )}
                    <div
                      className={`rounded-lg border p-3 ${
                        owned
                          ? 'border-amber-700/40 bg-amber-950/20'
                          : reqOk
                            ? 'border-emerald-900/50 bg-[#0a1210]'
                            : 'border-emerald-950 bg-[#080e0b] opacity-50'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-display text-sm font-bold text-emerald-100">{up.name}</div>
                          <p className="mt-1 text-xs text-emerald-200/55">{up.description}</p>
                          {up.requires && (
                            <p className="mt-1 text-[10px] text-emerald-700">
                              Voraussetzung: {up.requires.join(', ')}
                            </p>
                          )}
                        </div>
                        {owned ? (
                          <span className="text-xs text-amber-400">aktiv</span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-gold text-xs"
                            disabled={!reqOk || !canPay}
                            onClick={() => buyShady(up.id)}
                          >
                            {formatEuro(up.cost)}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
