/** Shared Cure-/Ausgabe-Kapazität (Auto + UI + Forecast). */

import { RATES } from '../data/gameConfig'

type StatNpc = { koerperlich: number; geistig: number }
type GeistNpc = { geistig: number }

function has(owned: string[], id: string): boolean {
  return owned.includes(id)
}

/** Skill-Multiplikator für Auto-Trimm / Cure-Batch. */
export function trimSkillMult(shadyOwned: string[]): number {
  let m = 1
  if (has(shadyOwned, 'cure_rack')) m *= RATES.trimSkillCureRack
  if (has(shadyOwned, 'schere_waage')) m *= RATES.trimSkillSchere
  if (has(shadyOwned, 'quality_lab')) m *= RATES.trimSkillLab
  return m
}

/** Skill-Multiplikator für Auto-Ausgabe. */
export function distSkillMult(shadyOwned: string[]): number {
  let m = 1
  if (has(shadyOwned, 'ausgabe_desk')) m *= RATES.distSkillDesk
  if (has(shadyOwned, 'ausgabe_247')) m *= RATES.distSkill247
  if (has(shadyOwned, 'retail_flow')) m *= RATES.distSkillRetail
  if (has(shadyOwned, 'schere_waage')) m *= RATES.distSkillSchere
  return m
}

export function computeTrimBatch(args: {
  shadyOwned: string[]
  staffErnter: number
  ernteNpcs: StatNpc[]
}): number {
  const { shadyOwned, staffErnter, ernteNpcs } = args
  const hasCrew = ernteNpcs.length > 0 || staffErnter > 0
  const ernteStat =
    ernteNpcs.reduce((a, n) => a + (n.koerperlich * 0.6 + n.geistig * 0.4), 0) /
    Math.max(1, ernteNpcs.length)
  let base = hasCrew
    ? RATES.trimCapacityBase
    : RATES.trimCapacityBase * RATES.trimNoCrewMult
  base *= trimSkillMult(shadyOwned)
  return (
    base +
    staffErnter * RATES.trimCapacityBase * RATES.trimStaffMult +
    ernteNpcs.length *
      RATES.trimCapacityBase *
      RATES.trimNpcMult *
      (0.45 + ernteStat / 160)
  )
}

export function computeDistBatch(args: {
  shadyOwned: string[]
  staffAusgabe: number
  ausgabeNpcs: GeistNpc[]
  demandMult?: number
  cscCount?: number
}): number {
  const { shadyOwned, staffAusgabe, ausgabeNpcs, demandMult = 1, cscCount = 1 } = args
  const hasCrew = ausgabeNpcs.length > 0 || staffAusgabe > 0
  const ausgabeStat =
    ausgabeNpcs.reduce((a, n) => a + n.geistig, 0) / Math.max(1, ausgabeNpcs.length)
  let base = hasCrew
    ? RATES.distributionCapacityBase
    : RATES.distributionCapacityBase * RATES.distNoCrewMult
  base *= distSkillMult(shadyOwned)
  const empire =
    1 + RATES.distPerExtraCsc * Math.max(0, Math.floor(cscCount) - 1)
  return (
    (base +
      staffAusgabe * RATES.distributionCapacityBase * RATES.distStaffMult +
      ausgabeNpcs.length *
        RATES.distributionCapacityBase *
        RATES.distNpcMult *
        (0.4 + ausgabeStat / 140)) *
    demandMult *
    empire
  )
}

export function computeManualTrimGrams(args: {
  shadyOwned: string[]
  staffErnter: number
  ernteNpcs: StatNpc[]
}): number {
  const { shadyOwned, staffErnter, ernteNpcs } = args
  const fit =
    ernteNpcs.reduce((a, n) => a + n.koerperlich * 0.6 + n.geistig * 0.4, 0) /
    Math.max(1, ernteNpcs.length)
  let amount =
    RATES.manualTrimBaseG +
    staffErnter * RATES.manualTrimPerStaff +
    ernteNpcs.length * RATES.manualTrimPerNpc * (0.5 + fit / 200)
  amount *= trimSkillMult(shadyOwned)
  return amount
}

export function computeManualDispenseGrams(args: {
  shadyOwned: string[]
  staffAusgabe: number
  ausgabeNpcs: GeistNpc[]
}): number {
  const { shadyOwned, staffAusgabe, ausgabeNpcs } = args
  const fit =
    ausgabeNpcs.reduce((a, n) => a + n.geistig, 0) / Math.max(1, ausgabeNpcs.length)
  let amount =
    RATES.manualDispenseBaseG +
    staffAusgabe * RATES.manualDispensePerStaff +
    ausgabeNpcs.length * RATES.manualDispensePerNpc * (0.4 + fit / 150)
  amount *= distSkillMult(shadyOwned)
  return amount
}
