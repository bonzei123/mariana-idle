import { useEffect, useMemo, useState } from 'react'
import {
  SHADY_PATH_LABELS,
  SHADY_UPGRADES,
  SKILL_PAYOUT_LABELS,
  SKILL_PRIVAT_PAY_MULT,
  SKILL_TIER_COST_GROWTH,
  SKILL_TIER_UNLOCK_AT,
  formatEuro,
  skillListedCost,
  skillPayCost,
  skillPayoutOf,
  skillTierCostMult,
  skillTierUnlockAt,
  type ShadyPath,
  type ShadyUpgradeDef,
} from '../../data/gameConfig'
import { skillEffectOf } from '../../data/skillEffects'
import { BLACKBOX_RATES } from '../../data/systemsConfig'
import { getSiphonPreview, useGameStore } from '../../store/gameStore'
import { GmbHBriefcase } from '../CannabisIcons'
import { SectionTitle } from '../SectionTitle'

const PATHS: ShadyPath[] = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']

type TreeMetrics = { nodeW: number; nodeH: number; colGap: number; rowGap: number }

const DESKTOP_METRICS: TreeMetrics = { nodeW: 148, nodeH: 92, colGap: 28, rowGap: 56 }
const MOBILE_METRICS: TreeMetrics = { nodeW: 118, nodeH: 78, colGap: 16, rowGap: 40 }

function useCompactTree() {
  const [compact, setCompact] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const onChange = () => setCompact(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return compact
}

function layoutPath(upgrades: ShadyUpgradeDef[], m: TreeMetrics) {
  const byTier = new Map<number, ShadyUpgradeDef[]>()
  for (const u of upgrades) {
    const list = byTier.get(u.tier) ?? []
    list.push(u)
    byTier.set(u.tier, list)
  }
  for (const list of byTier.values()) {
    list.sort((a, b) => (a.branch ?? 0) - (b.branch ?? 0))
  }
  const tiers = [...byTier.keys()].sort((a, b) => a - b)
  const maxCols = Math.max(1, ...[...byTier.values()].map((l) => l.length))
  const positions = new Map<string, { x: number; y: number; tier: number }>()

  for (const tier of tiers) {
    const list = byTier.get(tier)!
    const totalW = list.length * m.nodeW + (list.length - 1) * m.colGap
    const startX = (maxCols * m.nodeW + (maxCols - 1) * m.colGap - totalW) / 2
    list.forEach((u, i) => {
      positions.set(u.id, {
        x: startX + i * (m.nodeW + m.colGap),
        y: tier * (m.nodeH + m.rowGap),
        tier,
      })
    })
  }

  const width = maxCols * m.nodeW + (maxCols - 1) * m.colGap
  const height = (tiers.length ? Math.max(...tiers) + 1 : 1) * (m.nodeH + m.rowGap) - m.rowGap
  return { positions, width, height, byTier }
}

export function ShadyTab() {
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const shadyLevel = useGameStore((s) => s.shadyLevel)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const peakMitglieder = useGameStore((s) => s.peakMitglieder)
  const progress = Math.max(mitglieder, peakMitglieder ?? 0)
  const blackboxMonthsLeft = useGameStore((s) => s.blackboxMonthsLeft)
  const skillPaySource = useGameStore((s) => s.skillPaySource)
  const buyShady = useGameStore((s) => s.buyShady)
  const setSkillPaySource = useGameStore((s) => s.setSkillPaySource)
  const activateBlackbox = useGameStore((s) => s.activateBlackbox)
  const siphonPreview = useGameStore((s) => getSiphonPreview(s))
  const [path, setPath] = useState<ShadyPath>('b')
  const [focusId, setFocusId] = useState<string | null>(null)
  const compact = useCompactTree()
  const metrics = compact ? MOBILE_METRICS : DESKTOP_METRICS
  const payPrivat = skillPaySource === 'privat'

  const meta = SHADY_PATH_LABELS[path]
  const upgrades = useMemo(
    () => SHADY_UPGRADES.filter((u) => u.path === path),
    [path],
  )
  const layout = useMemo(() => layoutPath(upgrades, metrics), [upgrades, metrics])
  const focus = focusId ? upgrades.find((u) => u.id === focusId) : null

  const ownedInPath = upgrades.filter((u) => shadyOwned.includes(u.id)).length
  const openTier = SKILL_TIER_UNLOCK_AT.filter((need) => progress >= need).length

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <GmbHBriefcase size={44} />
          <div>
            <SectionTitle
              as="h2"
              className="text-amber-300"
              title="Skilltree"
              help="Acht Pfade. Grow/Cluster → Vereinskasse (€/g skaliert mit Shady-Punkten). GmbH/Malta/Büro-Plattformen → Privat, volle Marge erst mit mehreren CSCs."
            />
          </div>
        </div>
        <p className="mt-2 text-[11px] text-emerald-200/60">
          Shady {shadyLevel}: Ausgabe +{(shadyLevel * 100).toFixed(0)} % €/g in die{' '}
          <span className="text-emerald-300">Vereinskasse</span>. Privat-Holding braucht ein CSC-Netz –
          ein Mega-Club allein lässt die GmbH hungern. Ab ~250k Privat kann die
          Prüfungsrücklage einen Teil vom Monatsgewinn abzweigen — nie den Bestand.
        </p>

        <div className="mt-3 rounded-xl border border-emerald-900/50 bg-[#07110c] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-display text-xs font-bold text-emerald-100">
                Zahlungsquelle
              </div>
              <p className="mt-0.5 max-w-xl text-[10px] leading-snug text-emerald-200/55">
                Privatvermögen muss erst wieder „in den Verein getunnelt“ werden (Scheinrechnung,
                Darlehen an Services-GmbH, …) – deshalb ×{SKILL_PRIVAT_PAY_MULT} Aufpreis.
              </p>
            </div>
            <div
              className="inline-flex rounded-full border border-emerald-900/60 bg-black/30 p-0.5"
              role="group"
              aria-label="Skill-Zahlungsquelle"
            >
              <button
                type="button"
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                  !payPrivat
                    ? 'bg-emerald-700/80 text-emerald-50 shadow'
                    : 'text-emerald-400/70 hover:text-emerald-200'
                }`}
                onClick={() => setSkillPaySource('kasse')}
              >
                Vereinskasse · 1×
              </button>
              <button
                type="button"
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                  payPrivat
                    ? 'bg-amber-700/85 text-amber-50 shadow'
                    : 'text-amber-400/60 hover:text-amber-200'
                }`}
                onClick={() => setSkillPaySource('privat')}
              >
                Privat · ×{SKILL_PRIVAT_PAY_MULT}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded border border-amber-800/50 bg-amber-950/30 px-2 py-1 text-amber-300">
            Shady-Level {shadyLevel}
          </span>
          <span className="rounded border border-sky-800/50 px-2 py-1 text-sky-200">
            Offene Tiers: {openTier}/{SKILL_TIER_UNLOCK_AT.length}
          </span>
          <span className="rounded border border-emerald-800 px-2 py-1 text-emerald-300">
            {siphonPreview}
          </span>
          <span className="rounded border border-emerald-700/40 px-2 py-1 text-emerald-200">
            Kasse {formatEuro(vereinKasse)}
          </span>
          <span className="rounded border border-amber-700/40 px-2 py-1 text-amber-400">
            Privat {formatEuro(privatVermoegen)}
          </span>
          <span
            className={`rounded border px-2 py-1 ${
              payPrivat
                ? 'border-amber-600/50 text-amber-300'
                : 'border-emerald-700/50 text-emerald-300'
            }`}
          >
            Aktiv: {payPrivat ? `Privat ×${SKILL_PRIVAT_PAY_MULT}` : 'Vereinskasse'}
          </span>
        </div>
        <p className="mt-2 text-[10px] text-emerald-600">
          Tier-Gates:{' '}
          {SKILL_TIER_UNLOCK_AT.map((n, i) => `T${i}@${n.toLocaleString('de-DE')}`).join(' · ')}
        </p>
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

      <div className="flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {PATHS.map((p) => {
          const m = SHADY_PATH_LABELS[p]
          const count = SHADY_UPGRADES.filter(
            (u) => u.path === p && shadyOwned.includes(u.id),
          ).length
          const total = SHADY_UPGRADES.filter((u) => u.path === p).length
          const active = path === p
          return (
            <button
              key={p}
              type="button"
              onClick={() => {
                setPath(p)
                setFocusId(null)
              }}
              className={`shrink-0 rounded-lg border px-3 py-2 text-left transition ${
                active
                  ? 'border-transparent bg-[#122019] shadow-[inset_0_0_0_1px]'
                  : 'border-emerald-950/80 bg-[#0a1210] opacity-75 hover:opacity-100'
              }`}
              style={
                active
                  ? { boxShadow: `inset 0 0 0 1px ${m.color}`, color: m.color }
                  : undefined
              }
            >
              <div className="font-display text-xs font-bold" style={{ color: m.color }}>
                {m.short}
              </div>
              <div className="text-[10px] text-emerald-200/50">
                {count}/{total}
              </div>
            </button>
          )
        })}
      </div>

      <div className="card overflow-hidden p-0">
        <div
          className="flex items-center justify-between gap-2 border-b border-emerald-950/80 px-4 py-2.5"
          style={{ borderBottomColor: `${meta.color}33` }}
        >
          <div>
            <h3 className="font-display font-bold" style={{ color: meta.color }}>
              {meta.title}
            </h3>
            <p className="text-[11px] text-emerald-200/50">
              {ownedInPath}/{upgrades.length} freigeschaltet · Tippe einen Knoten
            </p>
          </div>
        </div>

        {focus && (
          <div className="border-b border-emerald-950/80 bg-[#0a1210] px-4 py-3 md:hidden">
            <FocusPanel
              focus={focus}
              shadyOwned={shadyOwned}
              vereinKasse={vereinKasse}
              privatVermoegen={privatVermoegen}
              mitglieder={progress}
              skillPaySource={skillPaySource}
              buyShady={buyShady}
            />
          </div>
        )}

        <div className="skilltree-scroll overflow-x-auto overflow-y-auto px-3 py-5 md:px-6">
          <div
            className="relative mx-auto"
            style={{
              width: Math.max(layout.width, 280),
              height: layout.height,
              minHeight: 180,
            }}
          >
            <svg
              className="pointer-events-none absolute inset-0"
              width={layout.width}
              height={layout.height}
              aria-hidden
            >
              {upgrades.flatMap((up) => {
                const to = layout.positions.get(up.id)
                if (!to || !up.requires?.length) return []
                return up.requires
                  .map((reqId) => {
                    const fromUp = upgrades.find((u) => u.id === reqId)
                    const from = fromUp ? layout.positions.get(reqId) : null
                    if (!from) return null
                    const x1 = from.x + metrics.nodeW / 2
                    const y1 = from.y + metrics.nodeH
                    const x2 = to.x + metrics.nodeW / 2
                    const y2 = to.y
                    const midY = (y1 + y2) / 2
                    const ownedEdge =
                      shadyOwned.includes(reqId) && shadyOwned.includes(up.id)
                    const unlockedEdge = shadyOwned.includes(reqId)
                    return (
                      <path
                        key={`${reqId}-${up.id}`}
                        d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                        fill="none"
                        stroke={meta.color}
                        strokeWidth={ownedEdge ? 2.5 : 1.5}
                        strokeOpacity={ownedEdge ? 0.85 : unlockedEdge ? 0.45 : 0.2}
                        strokeDasharray={unlockedEdge ? undefined : '4 4'}
                      />
                    )
                  })
                  .filter(Boolean)
              })}
            </svg>

            {upgrades.map((up) => {
              const pos = layout.positions.get(up.id)!
              const owned = shadyOwned.includes(up.id)
              const reqOk = !up.requires || up.requires.every((r) => shadyOwned.includes(r))
              const tierNeed = skillTierUnlockAt(up.tier)
              const memberNeed = Math.max(tierNeed, up.unlockAtMitglieder ?? 0)
              const membersOk = progress >= memberNeed
              const price = skillPayCost(up.cost, skillPaySource, up.tier)
              const canPay = payPrivat
                ? privatVermoegen >= price
                : vereinKasse >= price
              const locked = !owned && (!reqOk || !membersOk)
              const selected = focusId === up.id
              return (
                <button
                  key={up.id}
                  type="button"
                  onClick={() => setFocusId(up.id)}
                  className={`absolute rounded-xl border px-2.5 py-2 text-left transition duration-150 ${
                    owned
                      ? 'shadow-[0_0_18px_rgba(245,158,11,0.15)]'
                      : locked
                        ? 'opacity-45'
                        : 'hover:-translate-y-0.5'
                  }`}
                  style={{
                    left: pos.x,
                    top: pos.y,
                    width: metrics.nodeW,
                    height: metrics.nodeH,
                    borderColor: owned
                      ? meta.color
                      : reqOk && membersOk
                        ? `${meta.color}88`
                        : '#064e3a66',
                    background: owned
                      ? `linear-gradient(160deg, ${meta.color}22, #0a1210 55%)`
                      : '#0a1210',
                    outlineColor: selected ? meta.color : undefined,
                    outlineWidth: selected ? 2 : undefined,
                    outlineStyle: selected ? 'solid' : undefined,
                    outlineOffset: selected ? 2 : undefined,
                  }}
                >
                  <div
                    className="truncate font-display text-[11px] font-bold leading-tight"
                    style={{
                      color: owned || (reqOk && membersOk) ? meta.color : '#6ee7b780',
                    }}
                  >
                    {up.name}
                  </div>
                  <p className="mt-1 line-clamp-2 text-[9px] leading-snug text-lime-200/75">
                    {!membersOk
                      ? `Gesperrt · ab ${memberNeed.toLocaleString('de-DE')} Mitgl.`
                      : (skillEffectOf(up.id) ?? up.description)}
                  </p>
                  <div className="absolute bottom-1.5 left-2.5 right-2.5 flex items-center justify-between text-[9px]">
                    <span className="text-emerald-600">T{up.tier}</span>
                    {owned ? (
                      <span className="font-bold text-amber-400">aktiv</span>
                    ) : (
                      <span
                        className={
                          canPay && reqOk && membersOk
                            ? payPrivat
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                            : 'text-emerald-700'
                        }
                      >
                        {formatEuro(price)}
                        {payPrivat ? ' P' : ''}
                      </span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {focus && (
          <div className="hidden border-t border-emerald-950/80 bg-[#0a1210] px-4 py-3 md:block">
            <FocusPanel
              focus={focus}
              shadyOwned={shadyOwned}
              vereinKasse={vereinKasse}
              privatVermoegen={privatVermoegen}
              mitglieder={progress}
              skillPaySource={skillPaySource}
              buyShady={buyShady}
            />
          </div>
        )}
      </div>
    </div>
  )
}

function FocusPanel({
  focus,
  shadyOwned,
  vereinKasse,
  privatVermoegen,
  mitglieder,
  skillPaySource,
  buyShady,
}: {
  focus: ShadyUpgradeDef
  shadyOwned: string[]
  vereinKasse: number
  privatVermoegen: number
  mitglieder: number
  skillPaySource: 'kasse' | 'privat'
  buyShady: (id: string) => void
}) {
  const listed = skillListedCost(focus.cost, focus.tier)
  const tierMult = skillTierCostMult(focus.tier)
  const price = skillPayCost(focus.cost, skillPaySource, focus.tier)
  const payPrivat = skillPaySource === 'privat'
  const canPay = payPrivat ? privatVermoegen >= price : vereinKasse >= price
  const tierNeed = skillTierUnlockAt(focus.tier)
  const memberNeed = Math.max(tierNeed, focus.unlockAtMitglieder ?? 0)
  const membersOk = mitglieder >= memberNeed
  const reqOk = !focus.requires || focus.requires.every((r) => shadyOwned.includes(r))
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <div className="font-display text-sm font-bold text-emerald-100">{focus.name}</div>
        <p className="mt-1 text-[10px] text-sky-300/85">{SKILL_PAYOUT_LABELS[skillPayoutOf(focus)]}</p>
        {skillEffectOf(focus.id) && (
          <p className="mt-2 rounded border border-lime-900/50 bg-lime-950/30 px-2.5 py-1.5 text-xs font-medium leading-snug text-lime-100">
            Effekt: {skillEffectOf(focus.id)}
          </p>
        )}
        <p className="mt-1.5 text-xs text-emerald-200/55">{focus.description}</p>
        {focus.requires && focus.requires.length > 0 && (
          <p className="mt-1 text-[10px] text-emerald-700">
            Braucht:{' '}
            {focus.requires
              .map((id) => SHADY_UPGRADES.find((u) => u.id === id)?.name ?? id)
              .join(' · ')}
          </p>
        )}
        <p className="mt-1 text-[10px] text-sky-400/80">
          Tier {focus.tier} · ab {memberNeed.toLocaleString('de-DE')} Mitglieder
          {!membersOk
            ? ` (aktuell ${mitglieder.toLocaleString('de-DE')})`
            : ''}
          {tierMult > 1
            ? ` · Preis ×${tierMult} (ab T3 je ×${SKILL_TIER_COST_GROWTH})`
            : ''}
        </p>
        <p className="mt-1 text-[10px] text-amber-500/80">
          +{focus.shadyPoints} Shady-Punkt{focus.shadyPoints === 1 ? '' : 'e'}
          {!shadyOwned.includes(focus.id)
            ? payPrivat
              ? ` · Privat getunnelt ×${SKILL_PRIVAT_PAY_MULT} (${formatEuro(listed)} → ${formatEuro(price)})`
              : ` · Vereinskasse ${formatEuro(price)}`
            : ''}
        </p>
      </div>
      {shadyOwned.includes(focus.id) ? (
        <span className="rounded border border-amber-700/50 px-3 py-1.5 text-xs text-amber-300">
          freigeschaltet
        </span>
      ) : (
        <button
          type="button"
          className={`btn text-xs ${payPrivat ? 'btn-gold' : 'btn-primary'}`}
          disabled={!reqOk || !membersOk || !canPay}
          onClick={() => buyShady(focus.id)}
        >
          {!membersOk
            ? `Ab ${memberNeed.toLocaleString('de-DE')} Mitgl.`
            : payPrivat
              ? `Tunneln · ${formatEuro(price)}`
              : `Freischalten · ${formatEuro(price)}`}
        </button>
      )}
    </div>
  )
}
