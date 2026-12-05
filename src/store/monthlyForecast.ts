/** Geschätzte Monatsbilanz für die UI (Hover auf Vereinskasse). */

import {
  GROW_ROOMS,
  RATES,
  STAFF,
  clusterCellCount,
  clusterRentMult,
  type StaffId,
} from '../data/gameConfig'
import { NPC_ROLES, type NpcRole } from '../data/npcConfig'
import { type SeasonId } from '../data/systemsConfig'
import { getSeason, milestoneIncomeBonus } from './systemsLogic'
import { totalEmpireMembers, type ClubLike } from './vereinLogic'

export interface ForecastLine {
  label: string
  amount: number
  side: 'in' | 'out'
}

export interface MonthlyForecast {
  income: number
  expenses: number
  net: number
  lines: ForecastLine[]
  /** z.B. Notbetrieb / Kassenschutz */
  note?: string
}

type ForecastState = {
  vereinKasse: number
  mitglieder: number
  verdacht: number
  cannabisVorrat: number
  trimmedBuffer: number
  staff: Record<StaffId, number>
  shadyOwned: string[]
  claimedMilestones: string[]
  finanzhaiLevel: number
  seasonId: SeasonId
  blackboxMonthsLeft: number
  rooms: { id: string; unlocked: boolean; saveOnVent: boolean }[]
  cscs: ClubLike[]
  npcs: {
    role: NpcRole
    linientreue: number
  }[]
}

function hasShady(s: ForecastState, id: string): boolean {
  return s.shadyOwned.includes(id)
}

function contributionMultiplier(state: ForecastState): number {
  let m = 1
  if (hasShady(state, 'autoverlaengerung')) m *= 1.08
  if (hasShady(state, 'sepa_zwang')) m *= 1.05
  if (hasShady(state, 'warteliste')) m *= 1.05
  if (hasShady(state, 'communityapp')) m *= 1.04
  if (hasShady(state, 'europa_standard')) m *= 1.03
  m *= 1 + milestoneIncomeBonus(state) * 0.65
  m *= getSeason(state).memberIncomeMult
  const hai = 1 + state.finanzhaiLevel * RATES.prestigeMultiplierPerLevel
  return m * hai
}

function feeIncome(state: ForecastState): number {
  const empire = totalEmpireMembers(state.cscs)
  const paying = Math.floor(empire * (1 - RATES.unpaidMemberFraction))
  const rate = RATES.mitgliedsbeitragMonat
  const soft = RATES.feeSoftcapMembers
  const full = Math.min(paying, soft)
  const over = Math.max(0, paying - soft)
  const raw = full * rate + over * rate * RATES.feeOvercapMult
  let fee = raw * contributionMultiplier(state)
  if (state.vereinKasse < 0) fee *= 1.28
  return fee
}

function dispenseIncomeEstimate(state: ForecastState): number {
  const empire = totalEmpireMembers(state.cscs)
  const demand = empire * RATES.memberDemandGramsPerMonth
  const ausgabeNpcs = state.npcs.filter((n) => n.role === 'ausgabe')
  const hasDist = ausgabeNpcs.length > 0 || state.staff.ausgabe > 0
  let distCap = hasDist
    ? RATES.distributionCapacityBase
    : RATES.distributionCapacityBase * 0.08
  distCap +=
    state.staff.ausgabe * RATES.distributionCapacityBase * 0.26 +
    ausgabeNpcs.length * RATES.distributionCapacityBase * 0.34
  if (hasShady(state, 'retail_flow')) distCap *= 1.25
  const stock = state.cannabisVorrat + state.trimmedBuffer
  const grams = Math.min(demand, distCap, Math.max(stock * 0.35, stock > 0 ? demand * 0.2 : 0))
  let euro = RATES.distributeEuroPerGram
  if (hasShady(state, 'quality_lab')) euro += 0.8
  return grams * euro
}

/** Prognose für einen „normalen“ Spielmonat (ohne Offline-Dämpfung). */
export function computeMonthlyForecast(state: ForecastState): MonthlyForecast {
  const lines: ForecastLine[] = []
  const inDebt = state.vereinKasse < 0
  const paying = Math.floor(
    totalEmpireMembers(state.cscs) * (1 - RATES.unpaidMemberFraction),
  )

  const fees = feeIncome(state)
  lines.push({ label: 'Mitgliedsbeiträge', amount: fees, side: 'in' })
  const dispense = dispenseIncomeEstimate(state)
  if (dispense > 0.5) {
    lines.push({ label: 'Ausgabe (Schätzung)', amount: dispense, side: 'in' })
  }

  for (const def of STAFF) {
    const n = state.staff[def.id] ?? 0
    if (n <= 0) continue
    const w = n * def.wageMonat
    lines.push({ label: `Scheinvertrag: ${def.name} ×${n}`, amount: w, side: 'out' })
  }

  let loyalWage = RATES.cscLoyalWageMonat
  let kiWage = RATES.cscKiWageMonat
  if (hasShady(state, 'lead_loyal_train')) loyalWage *= 0.8
  if (hasShady(state, 'lead_playbook')) loyalWage *= 0.75
  if (hasShady(state, 'lead_ki_swarm')) kiWage *= 0.75
  let loyalN = 0
  let kiN = 0
  for (const c of state.cscs) {
    if (c.manager === 'loyal') loyalN += 1
    if (c.manager === 'ki') kiN += 1
  }
  if (loyalN > 0) {
    lines.push({ label: `Vorstände ×${loyalN}`, amount: loyalN * loyalWage, side: 'out' })
  }
  if (kiN > 0) {
    lines.push({ label: `KI-Leitung ×${kiN}`, amount: kiN * kiWage, side: 'out' })
  }

  let npcWageMult = hasShady(state, 'lead_roster') ? 0.85 : 1
  if (hasShady(state, 'schichtplan')) npcWageMult *= 0.92
  if (hasShady(state, 'gemeinschaftskueche')) npcWageMult *= 0.92
  let npcWages = 0
  let npcActive = 0
  for (const n of state.npcs) {
    if (n.role === 'idle') continue
    const def = NPC_ROLES.find((r) => r.id === n.role)
    const mult = def?.wageMult ?? 1
    const vorstandDiscount =
      n.role === 'vorstand' ? 1 - Math.max(0, (n.linientreue - 40) / 250) : 1
    npcWages += RATES.npcWageBase * mult * vorstandDiscount * npcWageMult
    npcActive += 1
  }
  if (npcActive > 0) {
    lines.push({ label: `NPC-Löhne ×${npcActive}`, amount: npcWages, side: 'out' })
  }

  const cells = clusterCellCount(state.shadyOwned)
  for (const room of state.rooms) {
    if (!room.unlocked) continue
    const def = GROW_ROOMS.find((g) => g.id === room.id)
    if (!def) continue
    let rent = def.baseRentMonat
    if (hasShady(state, 'prod_holding')) rent *= 0.8
    if (hasShady(state, 'parkplatz') && def.id !== 'keller') rent *= 0.95
    if (hasShady(state, 'nachbar_petzen') && def.id !== 'keller') rent *= 0.88
    if (hasShady(state, 'mariana_cluster_ops') && def.id !== 'keller') rent *= 0.85
    if (def.id !== 'keller' && cells > 1) rent *= clusterRentMult(cells)
    if (hasShady(state, 'immobilien') && !inDebt) rent *= RATES.immobilienMultiplier
    else if (room.saveOnVent) rent *= 0.7
    lines.push({ label: `Miete ${def.name}`, amount: rent, side: 'out' })
  }

  if (hasShady(state, 'software')) {
    const soft = Math.max(0, state.cscs.length - 1) * RATES.softwareFeePerZweig
    if (soft > 0) {
      lines.push({ label: 'Software-Lizenzen', amount: soft, side: 'out' })
    }
  }
  if (!inDebt) {
    if (hasShady(state, 'malta_fees')) {
      let maltaPer = RATES.maltaFeePerMemberMonat
      if (hasShady(state, 'malta_empire')) maltaPer *= 1 + state.cscs.length * 0.015
      const malta = paying * maltaPer
      lines.push({ label: 'Malta Holding', amount: malta, side: 'out' })
    }
    if (hasShady(state, 'knospendoc')) {
      const f = paying * RATES.knospendocFeePerMember
      lines.push({ label: 'KnospenDoc', amount: f, side: 'out' })
    }
    if (hasShady(state, 'europa_standard')) {
      const f = paying * RATES.europaStandardFeePerMember
      lines.push({ label: 'Europa-Standard™', amount: f, side: 'out' })
    }
    if (hasShady(state, 'cannabis_adac')) {
      const f = paying * RATES.cannabisAdacFeePerMember
      lines.push({ label: 'GrünPannenhilfe', amount: f, side: 'out' })
    }
  }

  const stock = state.cannabisVorrat + state.trimmedBuffer
  if (stock > RATES.lagerSoftcapG) {
    const lager = (stock - RATES.lagerSoftcapG) * RATES.lagerCostPerGramMonat
    lines.push({ label: 'Lagerdruck', amount: lager, side: 'out' })
  }

  const feeIn = lines.find((l) => l.label === 'Mitgliedsbeiträge')?.amount ?? 0
  if (state.verdacht >= RATES.verdachtDangerAt) {
    const over = state.verdacht - RATES.verdachtDangerAt
    let fine = RATES.verdachtDangerFineBase + over * RATES.verdachtDangerFinePerPoint
    fine = Math.min(fine, Math.max(40, feeIn * RATES.verdachtFineFeeCap))
    lines.push({
      label: `StA-Druck (Verdacht ${state.verdacht.toFixed(0)})`,
      amount: fine,
      side: 'out',
    })
  }

  let expenseMult = inDebt ? 0.18 : 1
  if (inDebt && hasShady(state, 'steuerpool')) expenseMult *= 0.9

  const income = lines.filter((l) => l.side === 'in').reduce((a, l) => a + l.amount, 0)
  // StA-Strafe und Lager nicht mit Kassenschutz-Ausgaben-Kappung verwechseln:
  // Ops-Ausgaben (Löhne/Miete) werden gedrosselt, StA bleibt sichtbar gekappt an Beiträge.
  const staLine = lines.find((l) => l.label.startsWith('StA-Druck'))
  const opsOut = lines
    .filter((l) => l.side === 'out' && l !== staLine)
    .reduce((a, l) => a + l.amount, 0)
  let opsExpenses = opsOut * expenseMult
  let note: string | undefined
  if (inDebt) note = 'Notbetrieb: Ausgaben stark gedrosselt'
  if (state.vereinKasse < 5_000) {
    const capped = Math.min(opsExpenses, income * 0.85)
    if (capped + 0.5 < opsExpenses) {
      note = note
        ? `${note} · Kassenschutz aktiv`
        : 'Kassenschutz: Ausgaben an Beiträge gekoppelt'
    }
    opsExpenses = capped
  }
  const staOut = staLine?.amount ?? 0
  if (staOut > 0) {
    note = note
      ? `${note} · StA-Strafe aktiv – PR/Schreddern/Anwalt`
      : 'StA-Strafe aktiv – PR, Akten schreddern oder Anwalt'
  }
  const expenses = opsExpenses + staOut

  return {
    income,
    expenses,
    net: income - expenses,
    lines,
    note,
  }
}
