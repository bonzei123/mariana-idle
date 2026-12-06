import { MILESTONES, clamp } from '../data/gameConfig'
import {
  BLACKBOX_RATES,
  PR_RATES,
  QUALITY_RATES,
  RIVAL_NAMES,
  RIVAL_RATES,
  SEASONS,
  SEASON_RATES,
  type RivalClub,
  type SeasonId,
} from '../data/systemsConfig'

type BuffState = {
  claimedMilestones: string[]
  seasonId: SeasonId
  blackboxMonthsLeft: number
  shadyOwned: string[]
}

export function milestoneIncomeBonus(state: BuffState): number {
  return MILESTONES.filter((m) => state.claimedMilestones.includes(m.id)).reduce(
    (a, m) => a + (m.incomeBonus ?? 0),
    0,
  )
}

export function milestoneSiphonBonus(state: BuffState): number {
  return MILESTONES.filter((m) => state.claimedMilestones.includes(m.id)).reduce(
    (a, m) => a + (m.siphonBonus ?? 0),
    0,
  )
}

export function milestoneGrowBonus(state: BuffState): number {
  return MILESTONES.filter((m) => state.claimedMilestones.includes(m.id)).reduce(
    (a, m) => a + (m.growBonus ?? 0),
    0,
  )
}

export function milestoneVerdachtMult(state: BuffState): number {
  return MILESTONES.filter((m) => state.claimedMilestones.includes(m.id)).reduce(
    (a, m) => a * (m.verdachtMult ?? 1),
    1,
  )
}

export function getSeason(state: { seasonId: SeasonId }) {
  return SEASONS.find((s) => s.id === state.seasonId) ?? SEASONS[0]
}

export function rollNextSeason(current: SeasonId): { id: SeasonId; months: number } {
  const pool = SEASONS.filter((s) => s.id !== current)
  const pick = pool[Math.floor(Math.random() * pool.length)] ?? SEASONS[0]
  const months =
    SEASON_RATES.monthsPerSeasonMin +
    Math.floor(
      Math.random() * (SEASON_RATES.monthsPerSeasonMax - SEASON_RATES.monthsPerSeasonMin + 1),
    )
  return { id: pick.id, months }
}

export function spawnRival(existing: RivalClub[]): RivalClub | null {
  if (existing.length >= RIVAL_RATES.maxRivals) return null
  const used = new Set(existing.map((r) => r.name))
  const name = RIVAL_NAMES.find((n) => !used.has(n)) ?? `Rival Club ${existing.length + 1}`
  return {
    id: `rival-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    name,
    cityHint: ['Berlin', 'Hamburg', 'München', 'Köln', 'Leipzig'][Math.floor(Math.random() * 5)],
    power: 1 + Math.floor(Math.random() * 3),
  }
}

export function applyQualityAfterHarvest(
  quality: number,
  opts: { mold: boolean; saveOnVent: boolean; good: boolean },
): number {
  let q = quality
  if (opts.mold) q -= QUALITY_RATES.moldHit
  else if (opts.good) q += QUALITY_RATES.goodHarvestBump
  if (opts.saveOnVent) q -= QUALITY_RATES.ventSaveHit
  return clamp(q, 0, 100)
}

export function blackboxActive(state: BuffState): boolean {
  return state.blackboxMonthsLeft > 0 && state.shadyOwned.includes(BLACKBOX_RATES.upgradeId)
}

export function effectiveCrisisCountdownSec(base: number, state: BuffState): number {
  if (!blackboxActive(state)) return base
  return Math.max(8, Math.floor(base * BLACKBOX_RATES.crisisCountdownMult))
}

/** Netto-Tick: passive Quellen minus Decay (Decay-Betrag bereits skaliert). */
export function tickPrBarometer(
  value: number,
  passive: number,
  decay: number = PR_RATES.barometerDecayPerMonth,
): number {
  return clamp(value + passive - decay, 0, PR_RATES.barometerMax)
}

/** @deprecated nutze tickPrBarometer – bleibt für Imports */
export function decayPrBarometer(value: number, decay = PR_RATES.barometerDecayPerMonth): number {
  return tickPrBarometer(value, 0, decay)
}
