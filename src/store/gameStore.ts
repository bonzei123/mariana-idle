import { create } from 'zustand'
import {
  AUTOSAVE_MS,
  AUTO_OFFICE,
  CLICK_ACTIONS,
  CRISES,
  FASCISM_FLAVOR_IDS,
  GROW_ROOMS,
  GOAL_PRIVAT,
  ROOM_RELINQUISH_COOLDOWN_MS,
  roomLeaseCooldownKey,
  HALL_EMPIRE_SCALE_AT,
  KELLER_SOFTCAP_MEMBERS,
  LAWYER_QUIT_SHADY_LEVEL,
  LOG_TEMPLATES,
  MAX_LOG_ENTRIES,
  MAX_MEMBERS_PER_CSC,
  MAX_OFFLINE_MS,
  MAX_VEREINE,
  MILESTONES,
  MILESTONE_ACTIONS,
  MONTH_MS,
  PRIVAT_SANITY_CAP,
  RATES,
  SAVE_KEY,
  SAVE_VERSION,
  SKILL_PRIVAT_PAY_MULT,
  skillPayCost,
  type SkillPaySource,
  SHADY_UPGRADES,
  STAFF,
  START,
  STRAINS,
  TABS,
  TICK_MS,
  akquiseCooldownMult,
  akquiseCriticalSize,
  akquiseFiveChance,
  akquiseHitCount,
  akquiseMemberRange,
  akquiseTokenMult,
  branchFoundKiCost,
  clamp,
  clusterCellCount,
  clusterRentMult,
  clusterYieldFactor,
  cscPrivatEfficiency,
  feeSoftcapMembersFor,
  cureCatchupFromG,
  dispenseCatchupFromG,
  formatEuro,
  getBranchSlot,
  illegalAdIntervalMs,
  lagerComfortLimitG,
  privatAuditSink,
  progressMitglieder,
  randomDismissFlavor,
  rawPauseAlwaysG,
  rawPauseWithoutCrewG,
  scoutBatchSize,
  scoutIntervalEmpireMult,
  skillTierUnlockAt,
  staffCost,
  trimmedPauseAlwaysG,
  trimmedPauseWithoutCrewG,
  vorstandKandidatChanceFor,
  type CrisisId,
  type CscManager,
  type StaffId,
  type StrainId,
  type TabId,
} from '../data/gameConfig'
import {
  NPC_ROLES,
  isVorstandKandidat,
  isVorstandSuitable,
  npcFitness,
  randomNpcName,
  roleUsedOnCsc,
  rollNpcStats,
  type NpcRole,
} from '../data/npcConfig'
import {
  BLACKBOX_RATES,
  BURN_STOCK,
  DONATION_SCAM,
  FAKE_AUDIT,
  PR_RATES,
  QUALITY_RATES,
  RIVAL_RATES,
  SILENCE_MONEY,
  STREET_SALE,
  type RivalClub,
  type SeasonId,
  loadWeekly,
  saveWeekly,
} from '../data/systemsConfig'
import {
  ACHIEVEMENTS,
  mergeAchievementIds,
  newlyUnlockedAchievements,
  type AchievementSnapshot,
} from '../data/achievements'
import { loreIdsForRefs } from '../data/loreCards'
import { rollMonthlySatire } from '../data/monthlySatire'
import { playSting } from '../audio/stings'
import {
  computeDistBatch,
  computeManualDispenseGrams,
  computeManualTrimGrams,
  computeTrimBatch,
} from './pipelineCapacity'
import {
  applyQualityAfterHarvest,
  blackboxActive,
  tickPrBarometer,
  effectiveCrisisCountdownSec,
  getSeason,
  milestoneGrowBonus,
  milestoneIncomeBonus,
  milestoneSiphonBonus,
  milestoneVerdachtMult,
  rollNextSeason,
  spawnRival,
} from './systemsLogic'
import {
  clampCscMembers,
  clubCanOperate,
  createStarterCsc,
  freeStaffSlotsOnCsc,
  getActiveClub,
  pickRandomOperableClub,
  pickScoutTargetCsc,
  rosterSkillExtraSlots,
  staffSlotsForMembers,
  stripLegacyHq,
  syncMitgliederFromClubs,
  totalEmpireMembers,
  totalStaffSlots,
  usedStaffSlots,
  usedStaffSlotsOnCsc,
  vorstandGrowthBonus,
  vorstandSiphonShare,
} from './vereinLogic'

export {
  clampCscMembers,
  freeStaffSlotsOnCsc,
  rosterSkillExtraSlots,
  staffSlotsForMembers,
  totalStaffSlots,
  usedStaffSlots,
  usedStaffSlotsOnCsc,
} from './vereinLogic'

export interface LogEntry {
  id: number
  ts: number
  text: string
  tone: 'info' | 'money' | 'warn' | 'shady' | 'crisis'
}

export interface GrowRoomState {
  id: string
  unlocked: boolean
  strainId: StrainId
  progress: number // 0..1
  saveOnVent: boolean
  moldRiskVisual: number
}

export interface CscClub {
  id: string
  cityId: string
  name: string
  region: string
  members: number
  manager: CscManager
  managerNpcId: string | null
  hasStrohmann: boolean
  /** @deprecated Gesamtverein ist kein CSC */
  isHq?: boolean
}

export interface MemberNpc {
  id: string
  name: string
  koerperlich: number
  geistig: number
  linientreue: number
  /** Selten: darf neuen CSC gründen */
  vorstandKandidat: boolean
  role: NpcRole
  assignedCscId: string | null
}

export interface ActiveCrisis {
  id: CrisisId
  startedAt: number
  endsAt: number
  /** Effektive Countdown-Sekunden (inkl. Blackbox) – für den Fortschrittsbalken */
  countdownSec: number
}

export interface FloatingNumber {
  id: number
  x: number
  y: number
  text: string
  color: string
}

export interface MonthlyReportLine {
  label: string
  amount: number
}

export interface OfflineReport {
  elapsedMs: number
  monthsSimulated: number
  kasseDelta: number
  privatDelta: number
  membersDelta: number
  cannabisDelta: number
  clubDeltas: { id: string; name: string; membersDelta: number }[]
  notes: string[]
  scoutFinds: number
  scoutKandidaten: number
  scoutBlocked: number
  /** Summe über alle Offline-Monatsabschlüsse */
  feeTotal: number
  expenseTotal: number
  privatSkimTotal: number
  feeLines: MonthlyReportLine[]
  expenseLines: MonthlyReportLine[]
  privatLines: MonthlyReportLine[]
  calcNotes: string[]
  /** Legacy-Felder für alte UI */
  kasseGain: number
  privatGain: number
  membersGain: number
  cannabisGain: number
}

export interface UiToast {
  id: number
  text: string
  tone: 'info' | 'shady' | 'warn'
}

export interface UiSettings {
  reducedMotion: boolean
  /** 1 = normal, 1.5 = schneller Tick */
  tickSpeed: number
  /** Dezente Stings – default aus */
  soundEnabled: boolean
}

export type PrestigeBoost = 'scout' | 'grow' | 'pr'

export interface ScoutLifetime {
  attempts: number
  finds: number
  kandidaten: number
  blocked: number
}

export interface ScoutHistoryEntry {
  ts: number
  source: 'manual' | 'passive'
  result: 'hit' | 'miss' | 'blocked'
  name?: string
  kandidat?: boolean
}

export interface MonthlyReport {
  monthIndex: number
  fee: number
  expenses: number
  privatSkim: number
  satireLine: string
  highlights: string[]
  /** Aufschlüsselung Beiträge / Ausgaben / Privat */
  feeLines: MonthlyReportLine[]
  expenseLines: MonthlyReportLine[]
  privatLines: MonthlyReportLine[]
  /** z.B. Notbetrieb, Softcap */
  calcNotes: string[]
}

export interface ActiveRivalEvent {
  rivalId: string
  rivalName: string
  kind: 'spawn' | 'steal'
  endsAt: number
  pendingLoss?: number
  targetCscId?: string
  targetName?: string
}

/** Eine Station gleichzeitig: Cure-Charge oder Ausgabe-Schicht */
export interface PipelineJob {
  kind: 'cure' | 'dispense'
  grams: number
  startedAt: number
  endsAt: number
}

export interface GameState {
  version: number
  vereinKasse: number
  privatVermoegen: number
  mitglieder: number
  /** Höchststand Imperiums-Mitglieder – Tabs/Skills/Meilensteine bleiben frei */
  peakMitglieder: number
  cannabisVorrat: number
  vertrauen: number
  verdacht: number
  strukturPunkte: number
  finanzhaiLevel: number
  shadyLevel: number
  lawyerQuit: boolean
  unlockedStrains: StrainId[]
  rooms: GrowRoomState[]
  staff: Record<StaffId, number>
  shadyOwned: string[]
  cscs: CscClub[]
  npcs: MemberNpc[]
  claimedMilestones: string[]
  /** Einmal freigeschaltet = bleibt (auch wenn Bedingung später wegfällt) */
  unlockedAchievements: string[]
  activeTab: TabId
  log: LogEntry[]
  lastTick: number
  startedAtReal: number
  totalSimulatedMs: number
  lastSave: number
  lastCrisisCheck: number
  activeCrisis: ActiveCrisis | null
  cooldowns: Record<string, number>
  monthAcc: number
  totalPrivatEver: number
  floating: FloatingNumber[]
  offlineReport: OfflineReport | null
  prestigeOpen: boolean
  victoryReached: boolean
  /** Alle Achievements freigeschaltet (einmalig) */
  completionistReached: boolean
  /** Ephemeral: Sieg-/Completionist-Modal */
  victoryModal: null | 'billion' | 'completionist'
  clickPulse: number
  trimmedBuffer: number
  /** Manuelle Pipeline: Cure ODER Ausgabe, nie parallel spambar */
  pipelineJob: PipelineJob | null
  runId: number
  /** Neue Systeme */
  seasonId: SeasonId
  seasonMonthsLeft: number
  prBarometer: number
  chargeQuality: number
  rivals: RivalClub[]
  blackboxMonthsLeft: number
  weeklyPrivatStart: number
  tutorialStartAt: number
  tutorialDismissed: string[]
  /** Aktiver Verein in der UI (Akquise / Anbau) */
  activeCscId: string
  /** Passives Mitglieder-Scouting freigeschaltet */
  scoutUnlocked: boolean
  lastPassiveScoutAt: number
  /** Illegale Plakatierung / Dark-Social (Akquise-Pfad) */
  lastIllegalAdAt: number
  /** Skilltree-Kauf: Vereinskasse (1×) oder Privat (×SKILL_PRIVAT_PAY_MULT) */
  skillPaySource: SkillPaySource
  uiToast: UiToast | null
  /** Warteschlange, wenn schon ein Toast sichtbar ist */
  toastQueue: UiToast[]
  settings: UiSettings
  shareOpen: boolean
  /** Scout-Statistik (Run) */
  scoutLifetime: ScoutLifetime
  scoutHistory: ScoutHistoryEntry[]
  /** Monatsreport-Modal (ephemeral) */
  monthlyReport: MonthlyReport | null
  monthsPlayed: number
  /** Rivalen-Mini-Entscheidung */
  activeRivalEvent: ActiveRivalEvent | null
  /** Share-Card / Satire-Stats */
  peakVerdacht: number
  appsBuried: number
  /** Aktenordner-Lore */
  unlockedLore: string[]
}

interface GameActions {
  init: () => void
  tick: () => void
  setTab: (tab: TabId) => void
  setActiveCsc: (cscId: string) => void
  clickWerbung: (x?: number, y?: number) => void
  clickStammtisch: () => void
  clickSatzung: () => void
  unlockRoom: (roomId: string) => void
  /** Halle/Keller abmieten – stoppt Miete, Cooldown bis Neu-Anmieten */
  relinquishRoom: (roomId: string) => void
  unlockStrain: (strainId: StrainId) => void
  setRoomStrain: (roomId: string, strainId: StrainId) => void
  toggleVent: (roomId: string) => void
  /** Manuell ernten (Frühspiel / ohne Anbau-NPCs) */
  manualHarvest: (roomId: string) => void
  /** Manuell trimmen / curen */
  manualTrim: () => void
  /** Manuell an Mitglieder ausgeben */
  manualDispense: () => void
  /** Manuelles Scouting (Tier-0-Skill, langer Cooldown) */
  manualScout: () => void
  hireStaff: (id: StaffId) => void
  /** Scheinvertrag kündigen (−1 Slot, Lohn stoppt) */
  fireStaff: (id: StaffId) => void
  buyShady: (id: string) => void
  setSkillPaySource: (source: SkillPaySource) => void
  /** kandidat = Scout-Trait; ki = teure KI-Leitung ohne Kandidat */
  foundBranch: (mode?: 'kandidat' | 'ki') => void
  hireStrohmann: (cscId: string) => void
  /** Strohmänner für alle berechtigten CSCs kaufen (so weit Geld reicht) */
  hireAllStrohmaenner: () => void
  setCscManager: (cscId: string, manager: CscManager, npcId?: string) => void
  dismissNpc: (npcId: string) => void
  assignNpc: (npcId: string, role: NpcRole, cscId?: string) => void
  bulkAssignIdle: (role: NpcRole) => void
  unassignNpc: (npcId: string) => void
  clearToast: () => void
  /** Nächsten Toast aus der Queue anzeigen (intern) */
  setSettings: (patch: Partial<UiSettings>) => void
  openShare: () => void
  closeShare: () => void
  doPrPress: () => void
  /** Meilenstein-Aktionen (bleiben nach Claim freigeschaltet) */
  runVereinsabend: () => void
  runMitgliederversammlung: () => void
  runBehoerdentermin: () => void
  runNetzwerktreffen: () => void
  streetSell: (grams: number) => void
  donationScam: (amount: number) => void
  paySilence: () => void
  burnStock: (grams: number) => void
  fakeAudit: () => void
  shredAkten: () => void
  activateBlackbox: () => void
  fightRival: (rivalId: string) => void
  dismissTutorialTip: (id: string) => void
  resolveCrisis: (choiceId: string) => void
  resolveRivalEvent: (choice: 'fight' | 'pr' | 'ignore') => void
  dismissOffline: () => void
  dismissMonthlyReport: () => void
  /** Nach Tab-Hintergrund / Android-Throttle: Offline nachziehen */
  resumeCatchUp: () => void
  openPrestige: () => void
  closePrestige: () => void
  closeVictoryModal: () => void
  doPrestige: (boost: PrestigeBoost) => void
  save: () => void
  exportSave: () => string
  importSave: (json: string) => boolean
  clearFloating: (id: number) => void
  resetHard: () => void
}

/** Privat-%-Wachstum mit Softcap (verhindert Overnight-Billionen). */
function privatCompoundGain(amount: number, rate: number): number {
  if (amount <= 0 || rate <= 0) return 0
  const soft = RATES.privatCompoundSoftcap
  if (amount <= soft) return amount * rate
  return soft * rate + (amount - soft) * rate * RATES.privatCompoundTail
}

function harvestRoomYield(
  s: GameState,
  room: { strainId: StrainId; saveOnVent: boolean; moldRiskVisual: number },
  def: (typeof GROW_ROOMS)[number],
  cycles: number,
): { yieldG: number; molded: boolean; next: GameState } {
  const strainMap = Object.fromEntries(STRAINS.map((x) => [x.id, x])) as Record<
    StrainId,
    (typeof STRAINS)[0]
  >
  const strain = strainMap[room.strainId] ?? strainMap.hecke
  const empire = totalEmpireMembers(s.cscs)
  let yieldMult = RATES.yieldMult
  if (hasShady(s, 'grow_nutes')) yieldMult *= 1.18
  if (hasShady(s, 'grow_co2')) {
    const halls = s.rooms.filter((r) => r.unlocked && r.id !== 'keller').length
    yieldMult *= 1 + halls * 0.1
  }
  // Hallen/Cluster – Zellen weich (nicht ×5 auf den ganzen Bunker)
  const isHall = def.id !== 'keller'
  let cellFactor = 1
  if (isHall) {
    const cluster = Math.max(1, clusterCellCount(s.shadyOwned))
    cellFactor = clusterYieldFactor(cluster)
    if (hasShady(s, 'cluster_1')) yieldMult *= 1.15
    if (hasShady(s, 'brandschutz_luecke')) yieldMult *= 1.1
    if (hasShady(s, 'mariana_cluster_ops')) yieldMult *= 1.06
    // Imperium skaliert nur in echten Hallen (gedeckelt)
    if (empire > HALL_EMPIRE_SCALE_AT) {
      yieldMult *=
        1 +
        Math.min(
          RATES.hallEmpireYieldCap,
          ((empire - HALL_EMPIRE_SCALE_AT) / 5_500) * (def.tents / 18),
        )
    }
  } else {
    // Keller bricht bei Wachstum ein → Hallen werden Pflicht
    if (empire > KELLER_SOFTCAP_MEMBERS) {
      const over = empire - KELLER_SOFTCAP_MEMBERS
      yieldMult *= Math.max(0.18, 1 - over / 550)
    }
  }
  // Bessere Sorten brauchen Fläche
  if (strain.id === 'terptrain' && def.tents < 3) yieldMult *= 0.55
  if (strain.id === 'omega' && def.tents < 8) yieldMult *= 0.4

  let yieldG =
    strain.yieldPerCycle *
    cycles *
    def.tents *
    def.tentYield *
    cellFactor *
    finanzhaiMult(s) *
    yieldMult
  // Eine Ernte darf die Pipeline nicht sprengen (Abpacken/Ausgabe)
  const perCycleCap = RATES.maxHarvestPerRoomCycleG
  if (yieldG > perCycleCap * Math.max(1, cycles)) {
    yieldG = perCycleCap * Math.max(1, cycles)
  }
  let molded = false
  let next = s
  let moldChance =
    RATES.moldBaseChancePerMonth * RATES.moldSavedVentMultiplier * 0.35 * cycles
  if (hasShady(s, 'brandschutz_luecke')) moldChance *= 1.25
  if (hasShady(s, 'lueftung_shared')) moldChance *= 0.6
  if (hasShady(s, 'entfeuchter')) moldChance *= 0.75
  if (room.saveOnVent && Math.random() < moldChance) {
    const lossFrac =
      RATES.moldLossFractionMin +
      Math.random() * (RATES.moldLossFractionMax - RATES.moldLossFractionMin)
    const lost = yieldG * lossFrac
    yieldG -= lost
    molded = true
    const trustHit = hasShady(s, 'schimmel')
      ? 2
      : hasShady(s, 'geruchsfolie')
        ? 4
        : 6
    next = {
      ...next,
      vertrauen: clamp(next.vertrauen - trustHit, 0, 100),
      log: pushLog(next, LOG_TEMPLATES.mold(lost), 'warn'),
    }
  }
  if (hasShady(s, 'zellenplan_chaos') && yieldG > 0 && Math.random() < 0.12) {
    next = {
      ...next,
      chargeQuality: clamp(next.chargeQuality - 3, 5, 100),
    }
  }
  return { yieldG, molded, next }
}

export type Store = GameState & GameActions

let logSeq = 1
let floatSeq = 1

function emptyStaff(): Record<StaffId, number> {
  return {
    grower: 0,
    ernter: 0,
    ausgabe: 0,
    inkasso: 0,
    anwalt: 0,
    verteidiger: 0,
  }
}

function initialRooms(): GrowRoomState[] {
  return GROW_ROOMS.map((r, i) => ({
    id: r.id,
    unlocked: i === 0 ? false : false,
    strainId: 'hecke' as StrainId,
    progress: 0,
    saveOnVent: false,
    moldRiskVisual: 0,
  }))
}

export function createInitialState(overrides: Partial<GameState> = {}): GameState {
  const now = Date.now()
  const starter = createStarterCsc(START.mitglieder)
  return {
    version: SAVE_VERSION,
    vereinKasse: START.vereinKasse,
    privatVermoegen: START.privatVermoegen,
    mitglieder: START.mitglieder,
    peakMitglieder: START.mitglieder,
    cannabisVorrat: START.cannabisVorrat,
    vertrauen: START.vertrauen,
    verdacht: START.verdacht,
    strukturPunkte: START.strukturPunkte,
    finanzhaiLevel: START.finanzhaiLevel,
    shadyLevel: START.shadyLevel,
    lawyerQuit: START.lawyerQuit,
    unlockedStrains: ['hecke'],
    rooms: initialRooms(),
    staff: emptyStaff(),
    shadyOwned: [],
    cscs: [starter],
    npcs: [],
    claimedMilestones: [],
    unlockedAchievements: [],
    activeTab: 'vorstand',
    log: [
      {
        id: logSeq++,
        ts: now,
        text: 'Gesamtverein steht. Erster CSC läuft unter deiner Leitung. Skills gelten global – neuer CSC nur mit seltenem Vorstandskandidaten.',
        tone: 'info',
      },
    ],
    lastTick: now,
    startedAtReal: now,
    totalSimulatedMs: 0,
    lastSave: now,
    lastCrisisCheck: now,
    activeCrisis: null,
    cooldowns: {},
    monthAcc: 0,
    totalPrivatEver: 0,
    floating: [],
    offlineReport: null,
    prestigeOpen: false,
    victoryReached: false,
    completionistReached: false,
    victoryModal: null,
    clickPulse: 0,
    trimmedBuffer: 0,
    pipelineJob: null,
    runId: 1,
    seasonId: 'normal',
    seasonMonthsLeft: 4,
    prBarometer: 0,
    chargeQuality: QUALITY_RATES.start,
    rivals: [],
    blackboxMonthsLeft: 0,
    weeklyPrivatStart: START.privatVermoegen,
    tutorialStartAt: now,
    tutorialDismissed: [],
    activeCscId: starter.id,
    scoutUnlocked: false,
    lastPassiveScoutAt: now,
    lastIllegalAdAt: now,
    skillPaySource: 'kasse',
    uiToast: null,
    toastQueue: [],
    settings: { reducedMotion: false, tickSpeed: 1, soundEnabled: false },
    shareOpen: false,
    scoutLifetime: { attempts: 0, finds: 0, kandidaten: 0, blocked: 0 },
    scoutHistory: [],
    monthlyReport: null,
    monthsPlayed: 0,
    activeRivalEvent: null,
    peakVerdacht: START.verdacht,
    appsBuried: 0,
    unlockedLore: [],
    ...overrides,
  }
}

/** Effektives Scout-Intervall (scout_tempo + Empire). */
export function effectiveScoutIntervalMs(state: GameState): number {
  let ms = hasShady(state, 'scout_tempo')
    ? Math.floor(RATES.scoutIntervalMs * RATES.scoutTempoMult)
    : RATES.scoutIntervalMs
  ms = Math.floor(ms * scoutIntervalEmpireMult(state.cscs.length))
  return Math.max(90_000, ms)
}

/** Effektive Passiv-Trefferchance (scout_radar + leicht Empire). */
export function effectiveScoutChance(state: GameState): number {
  const base = RATES.scoutPassiveChance
  let c = hasShady(state, 'scout_radar') ? base * RATES.scoutRadarChanceMult : base
  c *= 1 + Math.max(0, state.cscs.length - 1) * 0.02
  return Math.min(0.95, c)
}

function spawnScoutNpc(
  s: GameState,
  now: number,
  target: { id: string; name: string; members: number },
): { s: GameState; npc: MemberNpc; caps: number; used: number } {
  const caps = staffSlotsForMembers(
    target.members,
    rosterSkillExtraSlots(s.shadyOwned),
  )
  const used = usedStaffSlotsOnCsc(s.npcs, target.id)
  const kandidatChance = vorstandKandidatChanceFor(
    s.cscs.length,
    hasShady(s, 'scout_radar'),
  )
  const stats = rollNpcStats(Math.random, kandidatChance)
  const npc: MemberNpc = {
    id: `npc-${now}-${Math.floor(Math.random() * 9999)}`,
    name: randomNpcName(),
    ...stats,
    role: 'idle',
    assignedCscId: target.id,
  }
  return {
    s: { ...s, npcs: [...s.npcs, npc] },
    npc,
    caps,
    used,
  }
}

function tryPassiveScout(s: GameState, now: number): GameState {
  // Passiv nur mit auto_scout
  if (!hasShady(s, 'auto_scout')) return s
  const interval = effectiveScoutIntervalMs(s)
  if (now - s.lastPassiveScoutAt < interval) return s

  const firstTarget = pickScoutTargetCsc(s.cscs, s.npcs, s.activeCscId, s.shadyOwned)
  if (!firstTarget) {
    s.lastPassiveScoutAt = now
    s.scoutLifetime = bumpScoutLifetime(s, { attempts: 1, blocked: 1 })
    s = pushScoutHistory(s, { source: 'passive', result: 'blocked' })
    const t = withToast(s, 'Passiv-Scout: alle Slots voll – wegschicken oder wachsen.', 'warn')
    s.uiToast = t.uiToast
    s.toastQueue = t.toastQueue
    return s
  }

  s.lastPassiveScoutAt = now
  s.scoutLifetime = bumpScoutLifetime(s, { attempts: 1 })
  if (Math.random() >= effectiveScoutChance(s)) {
    s = pushScoutHistory(s, { source: 'passive', result: 'miss' })
    s.log = pushLog(s, LOG_TEMPLATES.scoutMiss(), 'info')
    return s
  }

  const batch = scoutBatchSize(s.cscs.length)
  const found: string[] = []
  let kandidaten = 0
  for (let i = 0; i < batch; i++) {
    const target = pickScoutTargetCsc(s.cscs, s.npcs, s.activeCscId, s.shadyOwned)
    if (!target) break
    const spawned = spawnScoutNpc(s, now + i, target)
    s = spawned.s
    if (spawned.npc.vorstandKandidat) kandidaten += 1
    found.push(
      `${spawned.npc.name}${spawned.npc.vorstandKandidat ? '★' : ''}→${target.name}`,
    )
    s = pushScoutHistory(s, {
      source: 'passive',
      result: 'hit',
      name: spawned.npc.name,
      kandidat: !!spawned.npc.vorstandKandidat,
    })
  }
  if (found.length === 0) return s
  s.scoutLifetime = bumpScoutLifetime(s, { finds: found.length, kandidaten })
  s.log = pushLog(s, `${LOG_TEMPLATES.scout(found.join(', '))}`, 'info')
  return s
}

type AkquiseHit = {
  clubId: string
  clubName: string
  n: number
  token: number
  critical: boolean
}

/**
 * Eine Akquise-Auflösung: Empire skaliert Mitgliederzahl und kritische Hits.
 */
function resolveAkquiseHit(
  s: GameState,
  preferClubId?: string | null,
): AkquiseHit | null {
  const open = s.cscs.filter((c) => clubCanOperate(c) && c.members < MAX_MEMBERS_PER_CSC)
  let club =
    preferClubId != null ? open.find((c) => c.id === preferClubId) : undefined
  if (!club) {
    club = open.length
      ? open[Math.floor(Math.random() * open.length)]
      : pickRandomOperableClub(s.cscs) ?? undefined
  }
  if (!club || !clubCanOperate(club) || club.members >= MAX_MEMBERS_PER_CSC) return null

  const room = MAX_MEMBERS_PER_CSC - club.members
  const cscN = s.cscs.length
  const fiveChance = akquiseFiveChance(s.shadyOwned, cscN)
  const critSize = akquiseCriticalSize(cscN, s.shadyOwned)
  let n: number
  let critical = false
  if (fiveChance > 0 && Math.random() < fiveChance) {
    n = Math.min(room, critSize)
    critical = n >= Math.min(5, critSize)
  } else {
    const { min, max } = akquiseMemberRange(cscN, s.finanzhaiLevel, s.shadyOwned)
    n = Math.min(room, min + Math.floor(Math.random() * (max - min + 1)))
  }
  if (n <= 0) return null
  const token = RATES.clickTokenBonus * n * akquiseTokenMult(s.shadyOwned)
  return { clubId: club.id, clubName: club.name, n, token, critical }
}

/** Mehrere Hits nur mit Skill „Flächendeckende Akquise“. */
function resolveAkquiseWave(s: GameState): AkquiseHit[] {
  const want = akquiseHitCount(s.cscs.length, s.shadyOwned)
  const hits: AkquiseHit[] = []
  const used = new Set<string>()
  for (let i = 0; i < want; i++) {
    const open = s.cscs.filter(
      (c) =>
        clubCanOperate(c) &&
        c.members < MAX_MEMBERS_PER_CSC &&
        !used.has(c.id),
    )
    const prefer = open.length
      ? open[Math.floor(Math.random() * open.length)]?.id
      : null
    // Simuliere Mitgliederzuwachs lokal für Room-Berechnung weiterer Hits
    const shadow: GameState = {
      ...s,
      cscs: s.cscs.map((c) => {
        const add = hits.filter((h) => h.clubId === c.id).reduce((a, h) => a + h.n, 0)
        return add ? { ...c, members: clampCscMembers(c.members + add) } : c
      }),
    }
    const hit = resolveAkquiseHit(shadow, prefer)
    if (!hit) break
    hits.push(hit)
    used.add(hit.clubId)
  }
  return hits
}

function applyAkquiseHits(s: GameState, hits: AkquiseHit[]): GameState {
  if (hits.length === 0) return s
  let cscs = s.cscs
  let kasse = s.vereinKasse
  for (const hit of hits) {
    cscs = cscs.map((c) =>
      c.id === hit.clubId ? { ...c, members: clampCscMembers(c.members + hit.n) } : c,
    )
    kasse += hit.token
  }
  return {
    ...s,
    cscs,
    vereinKasse: kasse,
    mitglieder: syncMitgliederFromClubs(cscs),
  }
}

/** Illegale Plakatierung: seltener Auto-Trigger derselben Akquise (inkl. Token/5er). */
function tryPassiveIllegalAd(s: GameState, now: number): GameState {
  if (!hasShady(s, 'aq_illegal')) return s
  const interval = illegalAdIntervalMs(s.shadyOwned, s.cscs.length)
  if (now - s.lastIllegalAdAt < interval) return s
  s.lastIllegalAdAt = now
  if (Math.random() >= RATES.illegalAdChance) {
    s.log = pushLog(s, 'Auto-Akquise: Kampagne lief – diesmal kein Beitritt.', 'info')
    return s
  }
  const hits = resolveAkquiseWave(s)
  if (hits.length === 0) {
    s.log = pushLog(s, 'Auto-Akquise: alle CSCs voll – nur StA hat zugeschaut.', 'warn')
    s.verdacht = clamp(s.verdacht + RATES.illegalAdVerdacht * 0.5, 0, 100)
    return s
  }
  s = applyAkquiseHits(s, hits)
  let heat = RATES.illegalAdVerdacht * (1 + (hits.length - 1) * 0.35)
  if (hasShady(s, 'aq_spam')) heat *= 1.35
  s.verdacht = clamp(s.verdacht + heat, 0, 100)
  const totalN = hits.reduce((a, h) => a + h.n, 0)
  const totalToken = hits.reduce((a, h) => a + h.token, 0)
  const crit = hits.some((h) => h.critical)
  const clubs = hits.map((h) => h.clubName).join(', ')
  s.log = pushLog(
    s,
    LOG_TEMPLATES.illegalAd(totalN, clubs, totalToken, heat, crit),
    'shady',
  )
  return s
}

/** Vorstand/KI weist Idle-NPCs des eigenen CSC automatisch zu. */
function autoManageCscStaff(s: GameState): GameState {
  let npcs = s.npcs.map((n) => ({ ...n }))
  for (const c of s.cscs) {
    const hasVorstand = c.manager === 'loyal' || c.manager === 'ki' || !!c.managerNpcId
    if (!hasVorstand || c.manager === 'player') continue
    let free = freeStaffSlotsOnCsc(s.cscs, npcs, c.id, s.shadyOwned)
    if (free <= 0) continue
    const idle = npcs
      .filter(
        (n) =>
          n.role === 'idle' &&
          n.assignedCscId === c.id &&
          !n.vorstandKandidat,
      )
      .sort((a, b) => b.koerperlich + b.geistig - (a.koerperlich + a.geistig))
    const roles: NpcRole[] = ['anbau', 'ernte', 'ausgabe']
    for (const cand of idle) {
      if (free <= 0) break
      const role = roles.sort((ra, rb) => {
        const ua = npcs.filter((n) => n.role === ra && n.assignedCscId === c.id).length
        const ub = npcs.filter((n) => n.role === rb && n.assignedCscId === c.id).length
        return ua - ub
      })[0]
      const def = NPC_ROLES.find((r) => r.id === role)
      if (!def) continue
      const roleUsed = roleUsedOnCsc(npcs, role, c.id)
      if (roleUsed >= def.maxSlots) continue
      npcs = npcs.map((n) =>
        n.id === cand.id ? { ...n, role, assignedCscId: c.id } : n,
      )
      free -= 1
    }
  }
  return { ...s, npcs }
}

function pushLog(state: GameState, text: string, tone: LogEntry['tone'] = 'info'): LogEntry[] {
  const entry: LogEntry = { id: logSeq++, ts: Date.now(), text, tone }
  return [entry, ...state.log].slice(0, MAX_LOG_ENTRIES)
}

function hasShady(state: GameState, id: string): boolean {
  return state.shadyOwned.includes(id)
}

/** Ausgabe-€/g: Basis + Lab + Shady-Punkte (Wertsteigerung → Vereinskasse). */
function saleEuroPerGram(s: GameState): number {
  let e = RATES.distributeEuroPerGram
  if (hasShady(s, 'quality_lab')) e += 0.8
  e *= 1 + (s.shadyLevel ?? 0) * RATES.shadyLevelEuroPerGPct
  return e
}

function finanzhaiMult(state: GameState): number {
  return 1 + state.finanzhaiLevel * RATES.prestigeMultiplierPerLevel
}

function contributionMultiplier(state: GameState): number {
  let m = 1
  if (hasShady(state, 'autoverlaengerung')) m *= 1.08
  if (hasShady(state, 'sepa_zwang')) m *= 1.05
  if (hasShady(state, 'warteliste')) m *= 1.05
  if (hasShady(state, 'communityapp')) m *= 1.04
  if (hasShady(state, 'europa_standard')) m *= 1.03
  m *= 1 + milestoneIncomeBonus(state) * 0.65
  m *= getSeason(state).memberIncomeMult
  return m * finanzhaiMult(state)
}

/** Beiträge: Softcap skaliert mit CSC-Netz, damit Imperien nicht bei Peanuts hängen. */
function membershipFeeIncome(payingMembers: number, state: GameState, feeMult: number): number {
  const rate = RATES.mitgliedsbeitragMonat
  const soft = feeSoftcapMembersFor(state.cscs.length)
  const full = Math.min(payingMembers, soft)
  const over = Math.max(0, payingMembers - soft)
  const raw = full * rate + over * rate * RATES.feeOvercapMult
  return raw * contributionMultiplier(state) * Math.max(0.05, feeMult)
}

function siphonRate(state: GameState): number {
  let rate = 0
  if (hasShady(state, 'berater')) rate += RATES.consultantSiphonRate
  if (hasShady(state, 'spesen_heft')) rate += 0.015
  if (hasShady(state, 'darlehen')) rate += 0.03
  if (hasShady(state, 'fuhrpark')) rate += 0.02
  if (hasShady(state, 'holdingdach')) rate += 0.04
  if (hasShady(state, 'konzernbilanz')) rate += 0.05
  if (hasShady(state, 'schattenbuch')) rate += 0.03
  if (hasShady(state, 'malta_siphon')) rate += RATES.maltaSiphonBonus
  if (hasShady(state, 'csc_franchise')) rate += 0.03
  rate += milestoneSiphonBonus(state)
  if (blackboxActive(state)) rate += BLACKBOX_RATES.siphonBonus
  const strohmannCount = state.cscs.filter((z) => z.hasStrohmann).length
  rate += strohmannCount * RATES.strohmannSiphonRate * (hasShady(state, 'strohmann_skill') ? 1 : 0.5)

  for (const c of state.cscs) {
    if (c.manager === 'loyal') {
      const npc = state.npcs.find((n) => n.id === c.managerNpcId)
      let share = vorstandSiphonShare(npc)
      if (hasShady(state, 'lead_loyal_network')) share += 0.02
      if (hasShady(state, 'lead_playbook')) share *= 0.95
      rate += share
    } else if (c.manager === 'ki') {
      let kiSiphon = RATES.cscKiSiphon
      if (hasShady(state, 'lead_ki_ops')) kiSiphon += 0.03
      rate += kiSiphon
    }
  }
  const loyal = state.cscs.filter((c) => c.manager === 'loyal').length
  const ki = state.cscs.filter((c) => c.manager === 'ki').length
  if (hasShady(state, 'lead_hybrid') && loyal > 0 && ki > 0) rate += 0.02
  if (hasShady(state, 'zellenplan_chaos')) rate += 0.02

  return Math.min(RATES.siphonHardCap, rate)
}

function migrateSave(raw: unknown): GameState | null {
  if (!raw || typeof raw !== 'object') return null
  const data = raw as Partial<GameState>
  const base = createInitialState()
  let merged: GameState = {
    ...base,
    ...data,
    version: SAVE_VERSION,
    staff: { ...base.staff, ...(data.staff ?? {}) },
    rooms: data.rooms?.length ? data.rooms : base.rooms,
    unlockedStrains: data.unlockedStrains?.length ? data.unlockedStrains : base.unlockedStrains,
    shadyOwned: data.shadyOwned ?? [],
    cscs: (() => {
      const legacyZweig = (
        data as Partial<GameState> & {
          zweigvereine?: Array<{
            id: string
            cityId: string
            name: string
            region: string
            members: number
            hasStrohmann: boolean
          }>
        }
      ).zweigvereine ?? []
      const fromZweig: CscClub[] = legacyZweig.map((z) => ({
        id: z.id.startsWith('csc-') ? z.id : `csc-up-${z.id}`,
        cityId: z.cityId,
        name: z.name,
        region: z.region,
        members: z.members,
        manager: 'none' as CscManager,
        managerNpcId: null,
        hasStrohmann: !!z.hasStrohmann,
        isHq: false,
      }))
      const fromCsc: CscClub[] = (data.cscs ?? []).map((c) => ({
        ...c,
        managerNpcId: c.managerNpcId ?? null,
        hasStrohmann: !!(c as CscClub).hasStrohmann,
        isHq: false,
        manager: c.manager === 'player' || c.id === 'csc-hq' || (c as CscClub).isHq
          ? ('player' as CscManager)
          : c.manager,
      }))
      const seen = new Set<string>()
      let mergedClubs = [...fromZweig, ...fromCsc].filter((c) => {
        if (seen.has(c.id)) return false
        seen.add(c.id)
        return true
      })
      mergedClubs = stripLegacyHq(mergedClubs)
      if (mergedClubs.length === 0) {
        mergedClubs = [createStarterCsc(data.mitglieder ?? START.mitglieder) as CscClub]
      }
      // Sicherstellen: mindestens ein player-geleiteter Starter
      if (!mergedClubs.some((c) => c.manager === 'player')) {
        mergedClubs = mergedClubs.map((c, i) =>
          i === 0 ? { ...c, manager: 'player' as CscManager, managerNpcId: null } : c,
        )
      }
      return mergedClubs
    })(),
    npcs: (data.npcs ?? []).map((n) => ({
      ...n,
      vorstandKandidat: !!(n as MemberNpc).vorstandKandidat,
    })),
    claimedMilestones: data.claimedMilestones ?? [],
    unlockedAchievements: Array.isArray((data as Partial<GameState>).unlockedAchievements)
      ? ((data as Partial<GameState>).unlockedAchievements as string[])
      : [],
    log: data.log?.length ? data.log : base.log,
    cooldowns: data.cooldowns ?? {},
    floating: [],
    offlineReport: null,
    prestigeOpen: false,
    victoryReached: data.victoryReached ?? false,
    completionistReached: data.completionistReached ?? false,
    victoryModal: null,
    activeCrisis: data.activeCrisis ?? null,
    startedAtReal: data.startedAtReal ?? data.tutorialStartAt ?? Date.now(),
    totalSimulatedMs:
      data.totalSimulatedMs ??
      Math.max(0, (data.lastTick ?? Date.now()) - (data.tutorialStartAt ?? Date.now())),
    seasonId: data.seasonId ?? 'normal',
    seasonMonthsLeft: data.seasonMonthsLeft ?? 4,
    prBarometer: data.prBarometer ?? 0,
    chargeQuality: data.chargeQuality ?? QUALITY_RATES.start,
    rivals: data.rivals ?? [],
    blackboxMonthsLeft: data.blackboxMonthsLeft ?? 0,
    weeklyPrivatStart: data.weeklyPrivatStart ?? data.privatVermoegen ?? 0,
    tutorialStartAt: data.tutorialStartAt ?? Date.now(),
    tutorialDismissed: data.tutorialDismissed ?? [],
    activeCscId: data.activeCscId ?? 'csc-starter',
    scoutUnlocked:
      (data.shadyOwned ?? []).includes('manual_scout') ||
      (data.shadyOwned ?? []).includes('auto_scout'),
    lastPassiveScoutAt: (data as Partial<GameState>).lastPassiveScoutAt ?? Date.now(),
    lastIllegalAdAt: (data as Partial<GameState>).lastIllegalAdAt ?? Date.now(),
    skillPaySource:
      (data as Partial<GameState>).skillPaySource === 'privat' ? 'privat' : 'kasse',
    pipelineJob: (data as Partial<GameState>).pipelineJob ?? null,
    uiToast: null,
    toastQueue: [],
    shareOpen: false,
    settings: {
      reducedMotion: !!(data as Partial<GameState>).settings?.reducedMotion,
      tickSpeed: Math.min(2, Math.max(0.75, (data as Partial<GameState>).settings?.tickSpeed ?? 1)),
      soundEnabled: !!(data as Partial<GameState>).settings?.soundEnabled,
    },
    scoutLifetime: (data as Partial<GameState>).scoutLifetime ?? {
      attempts: 0,
      finds: 0,
      kandidaten: 0,
      blocked: 0,
    },
    scoutHistory: Array.isArray((data as Partial<GameState>).scoutHistory)
      ? ((data as Partial<GameState>).scoutHistory as ScoutHistoryEntry[]).slice(0, 24)
      : [],
    monthlyReport: null,
    monthsPlayed: (data as Partial<GameState>).monthsPlayed ?? 0,
    activeRivalEvent: null,
    peakVerdacht: Math.max(
      (data as Partial<GameState>).peakVerdacht ?? 0,
      data.verdacht ?? START.verdacht,
    ),
    appsBuried: (data as Partial<GameState>).appsBuried ?? 0,
    unlockedLore: Array.isArray((data as Partial<GameState>).unlockedLore)
      ? ((data as Partial<GameState>).unlockedLore as string[])
      : [],
  }
  // Legacy: Personal-Unlock / auto_scout → manual_scout mitgeben (Hardlock-Fix)
  const legacyScout = !!(data as Partial<GameState>).scoutUnlocked
  if (legacyScout && !merged.shadyOwned.includes('auto_scout') && !merged.shadyOwned.includes('manual_scout')) {
    merged.shadyOwned = [...merged.shadyOwned, 'manual_scout']
    merged.shadyLevel += 1
  }
  if (merged.shadyOwned.includes('auto_scout') && !merged.shadyOwned.includes('manual_scout')) {
    merged.shadyOwned = [...merged.shadyOwned, 'manual_scout']
  }
  merged.scoutUnlocked =
    merged.shadyOwned.includes('manual_scout') || merged.shadyOwned.includes('auto_scout')
  // Milestone-IDs an Tab-Schwellen angleichen (v13 Spreizung)
  {
    const map: Record<string, string> = {
      m20: 'm25',
      m22: 'm25',
      m30: 'm80',
      m35: 'm40',
      m42: 'm120',
      m55: 'm500',
      m150: 'm1000',
    }
    const next = new Set<string>()
    for (const id of merged.claimedMilestones) {
      next.add(map[id] ?? id)
    }
    merged.claimedMilestones = [...next]
  }
  // 500 Mitgl./CSC + NPCs ohne Home-CSC dem Starter zuweisen
  merged.cscs = merged.cscs.map((c) => ({ ...c, members: clampCscMembers(c.members) }))
  const homeId = merged.activeCscId || merged.cscs[0]?.id || 'csc-starter'
  merged.npcs = merged.npcs.map((n) =>
    n.assignedCscId && merged.cscs.some((c) => c.id === n.assignedCscId)
      ? n
      : { ...n, assignedCscId: n.role === 'vorstand' ? n.assignedCscId : homeId },
  )
  merged.mitglieder = syncMitgliederFromClubs(merged.cscs)
  {
    let peak = Math.max(merged.peakMitglieder ?? 0, merged.mitglieder)
    for (const m of MILESTONES) {
      if (merged.claimedMilestones.includes(m.id)) peak = Math.max(peak, m.atMitglieder)
    }
    merged.peakMitglieder = peak
  }
  // ensure all room defs exist
  const roomMap = new Map(merged.rooms.map((r) => [r.id, r]))
  merged.rooms = GROW_ROOMS.map((def) => {
    const existing = roomMap.get(def.id)
    return (
      existing ?? {
        id: def.id,
        unlocked: false,
        strainId: 'hecke' as StrainId,
        progress: 0,
        saveOnVent: false,
        moldRiskVisual: 0,
      }
    )
  })
  merged.cscs = stripLegacyHq(merged.cscs)
  merged.mitglieder = syncMitgliederFromClubs(merged.cscs)
  if (!merged.cscs.some((c) => c.id === merged.activeCscId)) {
    merged.activeCscId = merged.cscs[0]?.id ?? 'csc-starter'
  }
  if (merged.vereinKasse < RATES.kasseHardFloor) {
    merged.vereinKasse = Math.max(merged.vereinKasse, -5_000)
    merged.log = pushLog(
      merged,
      'Sanierung: Vereinskasse aus dem Totalschaden geholt.',
      'warn',
    )
  }
  // Abgelaufene Krise beim Laden verwerfen
  if (merged.activeCrisis && merged.activeCrisis.endsAt <= Date.now()) {
    merged.activeCrisis = null
  } else if (merged.activeCrisis && !merged.activeCrisis.countdownSec) {
    const def = CRISES.find((c) => c.id === merged.activeCrisis!.id)
    merged.activeCrisis = {
      ...merged.activeCrisis,
      countdownSec: def?.countdownSec ?? 20,
    }
  }
  // v12+: nur absurd hohe Privat-Explosion (Compound-Bug) kappen – nicht das Endziel
  if (merged.privatVermoegen > PRIVAT_SANITY_CAP) {
    const before = merged.privatVermoegen
    merged.privatVermoegen = PRIVAT_SANITY_CAP
    merged.victoryReached =
      merged.victoryReached || merged.privatVermoegen >= GOAL_PRIVAT
    if (
      !merged.completionistReached &&
      (merged.unlockedAchievements?.length ?? 0) >= ACHIEVEMENTS.length &&
      ACHIEVEMENTS.every((a) => merged.unlockedAchievements.includes(a.id))
    ) {
      merged.completionistReached = true
    }
    merged.log = pushLog(
      merged,
      `Save-Sanierung: Privatvermögen ${before.toExponential(2)} → ${formatEuro(PRIVAT_SANITY_CAP)} (Compound-Bug).`,
      'warn',
    )
  }
  // v19: aktuell erfüllte Achievements einmalig in Persistenz übernehmen
  merged = syncUnlockedAchievements(merged, { silent: true })
  if (typeof data.lastTick === 'number' && data.lastTick > 0) {
    const elapsed = Math.min(MAX_OFFLINE_MS, Math.max(0, Date.now() - data.lastTick))
    if (elapsed > 15_000) {
      const sim = simulateOffline(merged, elapsed)
      return sim
    }
  }
  merged.lastTick = Date.now()
  return merged
}

type OfflineRollup = {
  fee: number
  expenses: number
  privatSkim: number
  feeLines: Map<string, number>
  expenseLines: Map<string, number>
  privatLines: Map<string, number>
  calcNotes: Set<string>
}

/** Ephemeral during simulateOffline – not persisted */
let activeOfflineRollup: OfflineRollup | null = null

function beginOfflineRollup() {
  activeOfflineRollup = {
    fee: 0,
    expenses: 0,
    privatSkim: 0,
    feeLines: new Map(),
    expenseLines: new Map(),
    privatLines: new Map(),
    calcNotes: new Set(),
  }
}

function mergeRollupLines(into: Map<string, number>, lines: MonthlyReportLine[]) {
  for (const line of lines) {
    into.set(line.label, (into.get(line.label) ?? 0) + line.amount)
  }
}

function accumulateOfflineMonth(parts: {
  fee: number
  expenses: number
  privatSkim: number
  feeLines: MonthlyReportLine[]
  expenseLines: MonthlyReportLine[]
  privatLines: MonthlyReportLine[]
  calcNotes: string[]
}) {
  const r = activeOfflineRollup
  if (!r) return
  r.fee += parts.fee
  r.expenses += parts.expenses
  r.privatSkim += parts.privatSkim
  mergeRollupLines(r.feeLines, parts.feeLines)
  mergeRollupLines(r.expenseLines, parts.expenseLines)
  mergeRollupLines(r.privatLines, parts.privatLines)
  for (const n of parts.calcNotes) r.calcNotes.add(n)
}

function finishOfflineRollup(): {
  feeTotal: number
  expenseTotal: number
  privatSkimTotal: number
  feeLines: MonthlyReportLine[]
  expenseLines: MonthlyReportLine[]
  privatLines: MonthlyReportLine[]
  calcNotes: string[]
} {
  const r = activeOfflineRollup
  activeOfflineRollup = null
  const sortDesc = (m: Map<string, number>) =>
    [...m.entries()]
      .map(([label, amount]) => ({ label, amount }))
      .filter((l) => Math.abs(l.amount) >= 0.5)
      .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
  if (!r) {
    return {
      feeTotal: 0,
      expenseTotal: 0,
      privatSkimTotal: 0,
      feeLines: [],
      expenseLines: [],
      privatLines: [],
      calcNotes: [],
    }
  }
  return {
    feeTotal: r.fee,
    expenseTotal: r.expenses,
    privatSkimTotal: r.privatSkim,
    feeLines: sortDesc(r.feeLines),
    expenseLines: sortDesc(r.expenseLines),
    privatLines: sortDesc(r.privatLines),
    calcNotes: [...r.calcNotes],
  }
}

function simulateOffline(state: GameState, elapsedMs: number): GameState {
  const before = {
    kasse: state.vereinKasse,
    privat: state.privatVermoegen,
    members: syncMitgliederFromClubs(state.cscs),
    cannabis: state.cannabisVorrat,
    vertrauen: state.vertrauen,
    clubs: Object.fromEntries(state.cscs.map((c) => [c.id, c.members])),
  }
  let s = {
    ...state,
    rooms: state.rooms.map((r) => ({ ...r })),
    staff: { ...state.staff },
    cscs: state.cscs.map((c) => ({ ...c })),
    npcs: state.npcs.map((n) => ({ ...n })),
  }
  beginOfflineRollup()
  // 2s-Schritte; Beiträge nach Offline-Monaten abdämpfen (kein Overnight-Mio.)
  const step = 2_000
  const steps = Math.min(Math.floor(elapsedMs / step), Math.floor(MAX_OFFLINE_MS / step))
  let offlineMonths = 0
  for (let i = 0; i < steps; i++) {
    let feeMult = 1
    if (offlineMonths >= RATES.offlineMidFeeMonths) feeMult = RATES.offlineLateFeeMult
    else if (offlineMonths >= RATES.offlineFullFeeMonths) feeMult = RATES.offlineMidFeeMult
    const growMult = offlineGrowYieldMult(offlineMonths)
    const accBefore = s.monthAcc
    s = applyDelta({ ...s, lastTick: s.lastTick + step }, step, feeMult, growMult, true)
    offlineMonths += Math.floor((accBefore + step) / MONTH_MS)
  }
  const rollup = finishOfflineRollup()
  // Passiv-Scout nachziehen (Skilltree-Intervall inkl. Tempo-Skill)
  const scoutEnd = Date.now()
  let scoutCursor = s.lastPassiveScoutAt || scoutEnd - elapsedMs
  let scoutFinds = 0
  let scoutKandidaten = 0
  let scoutBlocked = 0
  let guard = 0
  while (guard++ < 500) {
    const interval = effectiveScoutIntervalMs(s)
    if (scoutCursor + interval > scoutEnd) break
    scoutCursor += interval
    const beforeCount = s.npcs.length
    const beforeCaps = totalStaffSlots(s.cscs, s.shadyOwned)
    const beforeUsed = usedStaffSlots(s.npcs)
    s = tryPassiveScout({ ...s, lastPassiveScoutAt: scoutCursor - interval }, scoutCursor)
    if (s.npcs.length > beforeCount) {
      scoutFinds += 1
      const added = s.npcs[s.npcs.length - 1]
      if (added?.vorstandKandidat) scoutKandidaten += 1
    } else if (beforeUsed >= beforeCaps) {
      scoutBlocked += 1
    }
  }
  // Illegale Werbung offline nachziehen (seltene Intervalle)
  if (hasShady(s, 'aq_illegal')) {
    let adCursor = s.lastIllegalAdAt || scoutEnd - elapsedMs
    let adGuard = 0
    while (adGuard++ < 80) {
      const adInterval = illegalAdIntervalMs(s.shadyOwned, s.cscs.length)
      if (adCursor + adInterval > scoutEnd) break
      adCursor += adInterval
      s = tryPassiveIllegalAd({ ...s, lastIllegalAdAt: adCursor - adInterval }, adCursor)
    }
  }
  s.mitglieder = syncMitgliederFromClubs(s.cscs)
  s.lastTick = Date.now()
  const notes: string[] = []
  // Notbremse: Offline darf eine grüne/0-Kasse nicht neu verschulden
  if (RATES.offlineKasseNoNewDebt && before.kasse >= 0 && s.vereinKasse < 0) {
    s.vereinKasse = 0
    notes.push('Offline-Notbremse: Kasse nicht ins Minus geschoben')
  } else if (RATES.offlineKasseNoNewDebt && before.kasse < 0 && s.vereinKasse < before.kasse) {
    s.vereinKasse = before.kasse
    notes.push('Offline-Notbremse: bestehende Schulden nicht vertieft')
  }
  // Notbremse Vertrauen: Nacht darf die Stimmung nicht komplett killen
  const trustFloor = Math.max(0, before.vertrauen - RATES.offlineTrustMaxLoss)
  if (s.vertrauen < trustFloor) {
    s.vertrauen = trustFloor
    notes.push(
      `Offline-Notbremse: Vertrauen max. −${RATES.offlineTrustMaxLoss} (statt Totalschaden)`,
    )
  }
  // Notbremse Mitglieder: Offline max. X % Verlust
  const memberFloor = Math.max(
    5,
    Math.floor(before.members * (1 - RATES.offlineMembersMaxLossFrac)),
  )
  if (s.mitglieder < memberFloor && before.members > memberFloor) {
    const need = memberFloor - s.mitglieder
    let left = need
    s.cscs = s.cscs.map((c) => {
      if (left <= 0) return c
      const prev = before.clubs[c.id] ?? c.members
      const room = Math.max(0, prev - c.members)
      const add = Math.min(room, left)
      left -= add
      return { ...c, members: clampCscMembers(c.members + add) }
    })
    // Rest auf größten Club
    if (left > 0 && s.cscs.length > 0) {
      const i = s.cscs.reduce(
        (best, c, idx, arr) => (c.members > arr[best].members ? idx : best),
        0,
      )
      s.cscs = s.cscs.map((c, idx) =>
        idx === i ? { ...c, members: clampCscMembers(c.members + left) } : c,
      )
    }
    s.mitglieder = syncMitgliederFromClubs(s.cscs)
    notes.push(
      `Offline-Notbremse: Mitglieder max. −${Math.round(RATES.offlineMembersMaxLossFrac * 100)} %`,
    )
  }
  const monthsSimulated = Math.floor(elapsedMs / MONTH_MS)
  const kasseDelta = s.vereinKasse - before.kasse
  const privatDelta = s.privatVermoegen - before.privat
  const membersDelta = s.mitglieder - before.members
  const cannabisDelta = s.cannabisVorrat - before.cannabis
  const clubDeltas = s.cscs.map((c) => ({
    id: c.id,
    name: c.name,
    membersDelta: c.members - (before.clubs[c.id] ?? 0),
  }))
  notes.unshift(`${monthsSimulated} Spielmonat(e) nachgerechnet`)
  if (rollup.feeTotal > 0 || rollup.expenseTotal > 0) {
    notes.push(
      `Summe: +${formatEuro(rollup.feeTotal)} Beiträge · −${formatEuro(rollup.expenseTotal)} Ausgaben`,
    )
  }
  if (kasseDelta < 0 && privatDelta > 0) {
    notes.push(
      'Kasse runter / Privat hoch: Holding, Plattformen & Co. belasten den Verein und schieben an dich',
    )
  } else if (kasseDelta < 0) {
    notes.push('Kasse ist offline geschrumpft (Löhne/Miete/Lager – mit Offline-Schutz)')
  } else if (privatDelta > 0) {
    notes.push('Privatvermögen durch Holding/Inkasso gestiegen (Netz-Siphon offline aus)')
  }
  if (monthsSimulated > 0 && monthsSimulated <= RATES.offlineFullFeeMonths) {
    notes.push(
      `Erste ${RATES.offlineFullFeeMonths} Offline-Monate: volle Beiträge, aber kein Extra-Siphon aus der Kasse`,
    )
  }
  if (cannabisDelta > 200) {
    notes.push(
      'Ernte offline gedämpft – ohne Abpacken-Crew warten die Regale auf Personal',
    )
  }
  if (clubDeltas.some((c) => c.membersDelta > 0)) notes.push('CSCs haben passiv Mitglieder gewonnen')
  if (hasShady(s, 'auto_scout') && scoutFinds > 0) {
    notes.push(
      `Passiv-Scout: ${scoutFinds} Treffer offline` +
        (scoutKandidaten > 0 ? ` · ${scoutKandidaten} Vorstandskandidat(en)` : ''),
    )
  } else if (hasShady(s, 'auto_scout')) {
    notes.push('Passiv-Scout aktiv, diesmal keine Treffer')
  }
  if (scoutBlocked > 0) {
    notes.push(`Scout blockiert: ${scoutBlocked}× keine freien Mitarbeiter-Slots`)
  }
  s.offlineReport = {
    elapsedMs,
    monthsSimulated,
    kasseDelta,
    privatDelta,
    membersDelta,
    cannabisDelta,
    clubDeltas,
    notes,
    scoutFinds,
    scoutKandidaten,
    scoutBlocked,
    feeTotal: rollup.feeTotal,
    expenseTotal: rollup.expenseTotal,
    privatSkimTotal: rollup.privatSkimTotal,
    feeLines: rollup.feeLines,
    expenseLines: rollup.expenseLines,
    privatLines: rollup.privatLines,
    calcNotes: rollup.calcNotes,
    kasseGain: Math.max(0, kasseDelta),
    privatGain: Math.max(0, privatDelta),
    membersGain: Math.max(0, membersDelta),
    cannabisGain: Math.max(0, cannabisDelta),
  }
  s.log = pushLog(s, LOG_TEMPLATES.offline(elapsedMs / 3_600_000), 'info')
  return s
}

function offlineGrowYieldMult(offlineMonths: number): number {
  if (offlineMonths < RATES.offlineGrowFullMonths) return RATES.offlineGrowEarlyMult
  if (offlineMonths < RATES.offlineGrowMidMonths) return RATES.offlineGrowMidMult
  return RATES.offlineGrowLateMult
}

function completePipelineJob(s: GameState, now: number): GameState {
  const job = s.pipelineJob
  if (!job || now < job.endsAt) return s
  if (job.kind === 'cure') {
    return {
      ...s,
      cannabisVorrat: Math.max(0, s.cannabisVorrat),
      trimmedBuffer: s.trimmedBuffer + job.grams,
      pipelineJob: null,
      log: pushLog(s, `Abpacken fertig: ${job.grams.toFixed(0)} g bereit.`, 'info'),
      ...withToast(s, `Abpacken fertig · ${job.grams.toFixed(0)} g`, 'info'),
    }
  }
  const sale = job.grams * saleEuroPerGram(s)
  return {
    ...s,
    vereinKasse: s.vereinKasse + sale,
    pipelineJob: null,
    log: pushLog(
      s,
      `Ausgabe-Schicht: ${job.grams.toFixed(0)} g → +${sale.toFixed(0)} € Kasse.`,
      'money',
    ),
    ...withToast(s, `+${sale.toFixed(0)} € aus Ausgabe`, 'info'),
  }
}

function autoHarvestCooldownMs(s: GameState): number {
  const anbauNpcs = s.npcs.filter((n) => n.role === 'anbau')
  const fit =
    anbauNpcs.reduce((a, n) => a + (n.koerperlich * 0.7 + n.geistig * 0.3), 0) /
    Math.max(1, anbauNpcs.length)
  let factor = 1 - s.staff.grower * 0.04 - anbauNpcs.length * 0.035 - fit / 900
  if (hasShady(s, 'schere_waage')) factor *= 0.9
  return Math.max(9_000, Math.floor(RATES.autoHarvestCooldownMs * Math.max(0.42, factor)))
}

function autoCureCooldownMs(s: GameState): number {
  const ernteNpcs = s.npcs.filter((n) => n.role === 'ernte')
  const fit =
    ernteNpcs.reduce((a, n) => a + (n.koerperlich * 0.6 + n.geistig * 0.4), 0) /
    Math.max(1, ernteNpcs.length)
  let factor = 1 - s.staff.ernter * 0.04 - ernteNpcs.length * 0.038 - fit / 900
  if (hasShady(s, 'cure_rack')) factor *= 0.82
  if (hasShady(s, 'schere_waage')) factor *= 0.9
  if (hasShady(s, 'quality_lab')) factor *= 0.92
  return Math.max(4_200, Math.floor(RATES.autoCureCooldownMs * Math.max(0.32, factor)))
}

function autoDispenseCooldownMs(s: GameState): number {
  const ausgabeNpcs = s.npcs.filter((n) => n.role === 'ausgabe')
  const fit = ausgabeNpcs.reduce((a, n) => a + n.geistig, 0) / Math.max(1, ausgabeNpcs.length)
  let factor = 1 - s.staff.ausgabe * 0.04 - ausgabeNpcs.length * 0.04 - fit / 900
  if (hasShady(s, 'ausgabe_desk')) factor *= 0.82
  if (hasShady(s, 'ausgabe_247')) factor *= 0.82
  if (hasShady(s, 'retail_flow')) factor *= 0.88
  if (hasShady(s, 'schere_waage')) factor *= 0.9
  // Gleicher Floor wie Abpacken – sonst staut der Puffer trotz Max-Crew
  return Math.max(4_200, Math.floor(RATES.autoDispenseCooldownMs * Math.max(0.32, factor)))
}

function applyDelta(
  state: GameState,
  dtMs: number,
  feeMult = 1,
  growYieldMult = 1,
  offline = false,
): GameState {
  if (dtMs <= 0) return state
  let s: GameState = {
    ...state,
    rooms: state.rooms.map((r) => ({ ...r })),
    staff: { ...state.staff },
    cscs: state.cscs.map((c) => ({ ...c })),
    npcs: state.npcs.map((n) => ({ ...n })),
  }
  /** Offline-Session ODER gedämpfte Fees: AFK-Schutz (Siphon/Trust/…) */
  const offlineDamp = offline || feeMult < 0.999
  /** Offline: Vertrauenszerfall mit Beiträgen dämpfen (sonst Nacht = 0 Vertrauen) */
  const trustDecayMult = offlineDamp ? Math.max(0.06, feeMult * 0.35) : 1

  const now = state.lastTick
  s = completePipelineJob(s, now)

  const monthFrac = dtMs / MONTH_MS
  s.totalSimulatedMs += dtMs
  s.monthAcc += dtMs
  s.mitglieder = syncMitgliederFromClubs(s.cscs)
  s.peakMitglieder = Math.max(s.peakMitglieder ?? 0, s.mitglieder)

  // Grow ist Gesamtverein-global (Einstellungen für alle CSCs)
  const canGrow = s.cscs.some((c) => clubCanOperate(c))
  const anbauNpcs = s.npcs.filter((n) => n.role === 'anbau')
  const ernteNpcs = s.npcs.filter((n) => n.role === 'ernte')
  const ausgabeNpcs = s.npcs.filter((n) => n.role === 'ausgabe')
  const hasTrimCrew = ernteNpcs.length > 0 || s.staff.ernter > 0
  const hasDistCrew = ausgabeNpcs.length > 0 || s.staff.ausgabe > 0
  const anbauBonus =
    anbauNpcs.reduce((a, n) => a + n.koerperlich, 0) / 100 / Math.max(1, anbauNpcs.length || 1)
  const anbauIq =
    anbauNpcs.reduce((a, n) => a + n.geistig, 0) / Math.max(1, anbauNpcs.length || 1)
  let growSpeed =
    (1 +
      s.staff.grower * 0.14 +
      anbauNpcs.length * 0.14 +
      (anbauNpcs.length ? anbauBonus * 0.55 : 0) +
      milestoneGrowBonus(s)) *
    RATES.growSpeedMult
  if (hasShady(s, 'grow_led')) growSpeed *= 1.12
  if (hasShady(s, 'prod_holding')) growSpeed *= 1.08
  if (hasShady(s, 'schichtplan')) growSpeed *= 1.05
  const strainMap = Object.fromEntries(STRAINS.map((x) => [x.id, x])) as Record<
    StrainId,
    (typeof STRAINS)[0]
  >
  // Auto-Ernte: Anbau-NPCs + Grower-Scheinvertrag (wie Anbau-Tab)
  const harvestCrew = anbauNpcs.length > 0 || s.staff.grower > 0
  const autoHarvest = harvestCrew
  const cscN = Math.max(1, s.cscs.length)
  const rawPauseCrew = rawPauseWithoutCrewG(cscN)
  const rawPauseAll = rawPauseAlwaysG(cscN)
  const rawBlocked =
    (!hasTrimCrew && s.cannabisVorrat >= rawPauseCrew) || s.cannabisVorrat >= rawPauseAll

  for (const room of s.rooms) {
    if (!canGrow) break
    if (!room.unlocked) continue
    const strain = strainMap[room.strainId] ?? strainMap.hecke
    const cycle = strain.cycleMs / Math.max(0.15, growSpeed)
    if (autoHarvest || room.progress < 1) {
      room.progress += dtMs / cycle
    }
    room.moldRiskVisual = room.saveOnVent
      ? Math.min(1, room.moldRiskVisual + monthFrac * 0.25)
      : Math.max(0, room.moldRiskVisual - monthFrac * 0.4)

    // Manuell: bei 100 % stehen. Auto: max. 3 Zyklen stauen (kein 2000 %-Balken)
    if (!autoHarvest && room.progress > 1) {
      room.progress = 1
    } else if (autoHarvest && room.progress > 3) {
      room.progress = 3
    }
  }

  // Auto-Ernte in Intervallen (länger als manuell), ein Batch je Tick
  if (autoHarvest) {
    const nextAt = s.cooldowns.autoHarvest ?? 0
    if (now >= nextAt) {
      const readyRooms = s.rooms.filter((r) => r.unlocked && r.progress >= 1)
      if (readyRooms.length > 0 && !rawBlocked) {
        const room = readyRooms.sort((a, b) => b.progress - a.progress)[0]
        const def = GROW_ROOMS.find((g) => g.id === room.id)!
        // Nach langer Pause nicht alle aufgestauten Zyklen auf einmal dumpfen
        const cycles = Math.min(3, Math.max(1, Math.floor(room.progress)))
        room.progress = Math.max(0, room.progress - cycles)
        const harvested = harvestRoomYield(s, room, def, cycles)
        s = harvested.next
        const yieldG = harvested.yieldG * growYieldMult
        s.chargeQuality = applyQualityAfterHarvest(s.chargeQuality, {
          mold: harvested.molded,
          saveOnVent: room.saveOnVent,
          good: !harvested.molded && yieldG > 0,
        })
        if (hasShady(s, 'quality_lab') && yieldG > 0) {
          s.chargeQuality = clamp(s.chargeQuality + 1.5 * cycles, 0, 100)
        }
      if (yieldG > 0 && anbauNpcs.length > 0) {
        s.chargeQuality = clamp(s.chargeQuality + (anbauIq / 100) * 0.45 * cycles, 0, 100)
      }
        s.cannabisVorrat += yieldG
        if (yieldG > 0) {
          const lastHarvestLog = s.cooldowns.harvestLogAt ?? 0
          if (now - lastHarvestLog > 30_000) {
            s.log = pushLog(
              s,
              `${LOG_TEMPLATES.harvest(yieldG, def.name)} Qualität ${s.chargeQuality.toFixed(0)}%`,
              'info',
            )
            s.cooldowns.harvestLogAt = now
          }
        }
      }
      s.cooldowns.autoHarvest = now + autoHarvestCooldownMs(s)
    }
  }

  // Abpacken/Ausgabe: Ausgabe zuerst priorisieren; Abpacken stoppt bei vollem Abgepackt-Puffer
  const season = getSeason(s)
  const distBatch = computeDistBatch({
    shadyOwned: s.shadyOwned,
    staffAusgabe: s.staff.ausgabe,
    ausgabeNpcs,
    demandMult: season.demandMult,
    cscCount: cscN,
  })
  const dispenseFrom = dispenseCatchupFromG(cscN)
  let distributed = 0
  if (hasDistCrew) {
    const nextAt = s.cooldowns.autoDispense ?? 0
    if (now >= nextAt && s.trimmedBuffer > 0) {
      const catchUp =
        s.trimmedBuffer >= dispenseFrom
          ? Math.min(
              RATES.dispenseCatchupMaxBatches,
              Math.max(2, Math.ceil(s.trimmedBuffer / Math.max(distBatch, 40) / 3)),
            )
          : 1
      for (let i = 0; i < catchUp && s.trimmedBuffer > 0; i++) {
        const batch = Math.max(8, distBatch * (1 + i * 0.12))
        const take = Math.min(s.trimmedBuffer, batch)
        s.trimmedBuffer -= take
        distributed += take
      }
      s.cooldowns.autoDispense = now + autoDispenseCooldownMs(s)
    }
  }

  const trimBatch = computeTrimBatch({
    shadyOwned: s.shadyOwned,
    staffErnter: s.staff.ernter,
    ernteNpcs,
  })
  const cureFrom = cureCatchupFromG(cscN)
  const trimmedPauseCrew = trimmedPauseWithoutCrewG(cscN)
  const trimmedPauseAll = trimmedPauseAlwaysG(cscN)
  const trimBlocked =
    (!hasDistCrew && s.trimmedBuffer >= trimmedPauseCrew) ||
    s.trimmedBuffer >= trimmedPauseAll
  if (hasTrimCrew && !trimBlocked) {
    const nextAt = s.cooldowns.autoCure ?? 0
    if (now >= nextAt && s.cannabisVorrat > 0) {
      const backlog = s.cannabisVorrat
      const catchUp =
        backlog >= cureFrom
          ? Math.min(
              RATES.cureCatchupMaxBatches,
              Math.max(2, Math.ceil(backlog / Math.max(trimBatch, 40) / 4)),
            )
          : 1
      for (let i = 0; i < catchUp && s.cannabisVorrat > 0; i++) {
        const batch = Math.max(8, trimBatch * (1 + i * 0.12))
        const roomLeft = Math.max(0, trimmedPauseAll - s.trimmedBuffer)
        if (roomLeft < 1) break
        const canTrim = Math.min(s.cannabisVorrat, batch, roomLeft)
        s.cannabisVorrat -= canTrim
        s.trimmedBuffer += canTrim
      }
      s.cooldowns.autoCure = now + autoCureCooldownMs(s)
    }
  } else if (hasTrimCrew && trimBlocked) {
    // CD weiterschieben, damit nach Ausgabe sofort wieder gepackt wird
    const nextAt = s.cooldowns.autoCure ?? 0
    if (now >= nextAt) s.cooldowns.autoCure = now + autoCureCooldownMs(s)
  }
  if (distributed > 0) {
    s.vereinKasse += distributed * saleEuroPerGram(s)
  }

  // Monthly settlement when monthAcc crosses threshold
  while (s.monthAcc >= MONTH_MS) {
    s.monthAcc -= MONTH_MS
    s = settleMonth(s, feeMult, offline)
  }

  // Continuous soft drain of trust
  let trustDecay = hasShady(s, 'rhetorik')
    ? RATES.vertrauenDecayPerMonth * 0.5
    : RATES.vertrauenDecayPerMonth
  trustDecay *= season.trustDecayMult * trustDecayMult
  // low distribution relative to empire members hurts trust
  const demand =
    totalEmpireMembers(s.cscs) *
    RATES.memberDemandGramsPerMonth *
    monthFrac *
    season.demandMult
  if (distributed < demand * 0.3) {
    s.vertrauen = clamp(s.vertrauen - trustDecay * monthFrac * 0.55, 0, 100)
  } else {
    s.vertrauen = clamp(s.vertrauen - trustDecay * monthFrac * 0.12, 0, 100)
  }

  // Suspicion idle (offline stark dämpfen – sonst 100 Monate StA-Druck)
  let verdachtIdle = RATES.verdachtIdlePerMonth
  if (hasShady(s, 'kontovollmacht')) verdachtIdle *= 0.7
  if (hasShady(s, 'satzung_schild')) verdachtIdle *= 0.85
  if (hasShady(s, 'sepa_zwang')) verdachtIdle += 0.04
  if (hasShady(s, 'nachbar_petzen')) verdachtIdle += 0.05
  if (s.mitglieder > 2000) verdachtIdle *= 1.4
  verdachtIdle += s.shadyLevel * 0.05
  verdachtIdle *= season.verdachtMult * milestoneVerdachtMult(s)
  if (s.prBarometer >= PR_RATES.shieldAt) verdachtIdle *= PR_RATES.shieldVerdachtMult
  verdachtIdle *= trustDecayMult
  s.verdacht = clamp(s.verdacht + verdachtIdle * monthFrac, 0, 100)

  // Lawyer effects
  if (s.staff.anwalt > 0 && !s.lawyerQuit) {
    s.verdacht = clamp(s.verdacht - RATES.lawyerVerdachtReduction * monthFrac, 0, 100)
  }
  if (s.staff.verteidiger > 0) {
    s.verdacht = clamp(s.verdacht - 12 * monthFrac, 0, 100)
  }

  // High trust slowly attracts members passively (pro CSC, Cap 500)
  if (s.vertrauen > 60 && Math.random() < 0.02 * monthFrac * 30) {
    const gain = Math.max(1, Math.floor(s.cscs.length * 0.2 + 1))
    let left = gain
    s.cscs = s.cscs.map((c) => {
      if (left <= 0 || !clubCanOperate(c)) return c
      const room = MAX_MEMBERS_PER_CSC - c.members
      if (room <= 0) return c
      const add = Math.min(room, left)
      left -= add
      return { ...c, members: clampCscMembers(c.members + add) }
    })
    s.mitglieder = syncMitgliederFromClubs(s.cscs)
  }

  // Low trust attrition
  if (s.vertrauen < 25 && Math.random() < 0.05 * monthFrac * 20) {
    const loss = Math.max(1, Math.floor(s.mitglieder * 0.01))
    let left = loss
    s.cscs = s.cscs.map((c) => {
      if (left <= 0 || c.members <= 5) return c
      const lose = Math.min(left, c.members - 5)
      left -= lose
      return { ...c, members: clampCscMembers(c.members - lose) }
    })
    s.mitglieder = syncMitgliederFromClubs(s.cscs)
  }

  // Peak nie senken – Tabs/Skills bleiben nach einmaligem Erreichen frei
  s.peakMitglieder = Math.max(s.peakMitglieder ?? 0, s.mitglieder)

  // Milestone rewards (idempotent, Peak zählt)
  const progress = progressMitglieder(s)
  for (const m of MILESTONES) {
    if (progress < m.atMitglieder || s.claimedMilestones.includes(m.id)) continue
    s.claimedMilestones = [...s.claimedMilestones, m.id]
    if (m.reward === 'grow') {
      s.rooms = s.rooms.map((r) => (r.id === 'keller' ? { ...r, unlocked: true } : r))
    }
    s.strukturPunkte += RATES.milestoneStrukturGain
    s.log = pushLog(
      s,
      `Meilenstein: ${m.label} (bleibt freigeschaltet) · +${RATES.milestoneStrukturGain} SP`,
      'info',
    )
    Object.assign(
      s,
      withToast(s, `Meilenstein · ${m.label} · +${RATES.milestoneStrukturGain} SP`, 'info'),
    )
  }

  // Achievements: nicht jeden Tick – settleMonth / Offline / Spieleraktionen
  return s
}

export function buildAchievementSnapshot(s: GameState): AchievementSnapshot {
  const staffCount = (Object.values(s.staff) as number[]).reduce((a, n) => a + n, 0)
  return {
    mitglieder: syncMitgliederFromClubs(s.cscs),
    privatVermoegen: s.privatVermoegen,
    totalPrivatEver: s.totalPrivatEver,
    verdacht: s.verdacht,
    vertrauen: s.vertrauen,
    shadyLevel: s.shadyLevel,
    cscCount: s.cscs.length,
    cannabisVorrat: s.cannabisVorrat,
    trimmedBuffer: s.trimmedBuffer,
    lagerGram: s.cannabisVorrat + s.trimmedBuffer,
    prBarometer: s.prBarometer,
    shadyOwned: s.shadyOwned,
    staffCount,
    roomsUnlocked: s.rooms.filter((r) => r.unlocked).length,
    hasLoyalVorstand: s.cscs.some((c) => c.manager === 'loyal'),
    hasKiLeitung: s.cscs.some((c) => c.manager === 'ki'),
  }
}

/** Persistente Freischaltung: einmal drin, bleibt markiert. */
function syncUnlockedAchievements(state: GameState, opts?: { silent?: boolean }): GameState {
  const snap = buildAchievementSnapshot(state)
  const newly = newlyUnlockedAchievements(snap, state.unlockedAchievements ?? [])
  if (newly.length === 0) {
    // Reihenfolge/Filter gegen tote IDs bereinigen
    const cleaned = mergeAchievementIds(state.unlockedAchievements ?? [], [])
    if (cleaned.length === (state.unlockedAchievements ?? []).length) return state
    return { ...state, unlockedAchievements: cleaned }
  }
  const unlockedAchievements = mergeAchievementIds(
    state.unlockedAchievements ?? [],
    newly.map((a) => a.id),
  )
  let s: GameState = { ...state, unlockedAchievements }
  s = unlockLore(s, loreIdsForRefs('achievement', newly.map((a) => a.id)))
  if (opts?.silent) return s
  for (const a of newly) {
    s.log = pushLog(s, `Achievement: ${a.title}`, 'info')
  }
  const first = newly[0]
  const toast = withToast(
    s,
    newly.length === 1
      ? `🏆 ${first.title}`
      : `🏆 ${newly.length} Achievements · zuerst: ${first.title}`,
    'info',
  )
  s.uiToast = toast.uiToast
  s.toastQueue = toast.toastQueue
  playSting('achievement', s.settings.soundEnabled)
  // Completionist: alle Achievements
  if (
    !s.completionistReached &&
    unlockedAchievements.length >= ACHIEVEMENTS.length &&
    ACHIEVEMENTS.every((a) => unlockedAchievements.includes(a.id))
  ) {
    s.completionistReached = true
    s.victoryModal = 'completionist'
    s.log = pushLog(s, 'Completionist: alle Achievements freigeschaltet.', 'shady')
    playSting('victory', s.settings.soundEnabled)
    const done = withToast(s, '🏆 Alle Achievements – Vitrine voll!', 'shady')
    s.uiToast = done.uiToast
    s.toastQueue = done.toastQueue
  }
  return s
}

function settleMonth(state: GameState, feeMult = 1, offline = false): GameState {
  let s: GameState = {
    ...state,
    staff: { ...state.staff },
    rooms: state.rooms.map((r) => ({ ...r })),
    cscs: state.cscs.map((c) => ({ ...c })),
    npcs: state.npcs.map((n) => ({ ...n })),
  }
  /** Offline-Session: Schutz auch in den ersten Full-Fee-Monaten (kein Netz-Siphon) */
  const offlineDamp = offline || feeMult < 0.999
  const skimMult = offlineDamp ? Math.max(0.05, feeMult) : 1
  const netEff = cscPrivatEfficiency(s.cscs.length)
  const privatSkimMult = skimMult * netEff

  s.mitglieder = syncMitgliederFromClubs(s.cscs)
  const empireMembers = totalEmpireMembers(s.cscs)
  const payingMembers = Math.floor(empireMembers * (1 - RATES.unpaidMemberFraction))
  const feeBase = membershipFeeIncome(payingMembers, s, feeMult)
  let fee = feeBase
  // Schulden: Notzuschlag auf Beiträge, damit die Kasse wieder grün wird
  const feeDebtBoost = s.vereinKasse < 0
  if (feeDebtBoost) fee *= 1.28
  const privatBefore = s.privatVermoegen
  const monthHighlights: string[] = []
  const feeLines: MonthlyReportLine[] = []
  const expenseLines: MonthlyReportLine[] = []
  const privatLines: MonthlyReportLine[] = []
  const calcNotes: string[] = []
  if (netEff < 0.999) {
    calcNotes.push(
      `CSC-Netz-Effizienz ×${netEff.toFixed(2)} auf Holding/Plattform→Privat (${s.cscs.length} CSC)`,
    )
  }

  {
    const soft = feeSoftcapMembersFor(s.cscs.length)
    const rate = RATES.mitgliedsbeitragMonat
    const full = Math.min(payingMembers, soft)
    const over = Math.max(0, payingMembers - soft)
    const raw = full * rate + over * rate * RATES.feeOvercapMult
    const fm = Math.max(0.05, feeMult)
    const mult = contributionMultiplier(s)
    if (full > 0) {
      feeLines.push({
        label: `Volltarif ${full} × ${rate} € (bis ${soft} Mitgl.)`,
        amount: full * rate * fm,
      })
    }
    if (over > 0) {
      feeLines.push({
        label: `Über Volltarif ${over} × ${rate} € × ${RATES.feeOvercapMult}`,
        amount: over * rate * RATES.feeOvercapMult * fm,
      })
    }
    const skillPart = raw * (mult - 1) * fm
    if (Math.abs(skillPart) >= 0.5) {
      feeLines.push({
        label: `Skills/Saison/Hai ×${mult.toFixed(2)}`,
        amount: skillPart,
      })
    }
    if (feeDebtBoost) {
      feeLines.push({ label: 'Schulden-Zuschlag ×1,28', amount: fee - feeBase })
      calcNotes.push('Beitragszuschlag wegen negativer Kasse')
    }
  }

  s.vereinKasse += fee
  if (offlineDamp) {
    s.log = pushLog(
      s,
      LOG_TEMPLATES.monthIncome(fee, payingMembers, feeSoftcapMembersFor(s.cscs.length)),
      'money',
    )
  }

  // Lagerdruck bei Überbestand (Grenze skaliert mit CSC-Anzahl)
  const stock = s.cannabisVorrat + s.trimmedBuffer
  const lagerLimit = lagerComfortLimitG(s.cscs.length)
  if (stock > lagerLimit) {
    const over = stock - lagerLimit
    const lager = over * RATES.lagerCostPerGramMonat * skimMult
    s.vereinKasse -= lager
    expenseLines.push({ label: 'Lagerdruck (Überbestand)', amount: lager })
    let spoilFrac = RATES.lagerSpoilFracMonat * (offlineDamp ? Math.max(0.35, feeMult) : 1)
    if (hasShady(s, 'retail_flow')) spoilFrac *= 0.55
    const spoil = over * spoilFrac
    const fromRaw = Math.min(s.cannabisVorrat, spoil)
    s.cannabisVorrat -= fromRaw
    s.trimmedBuffer = Math.max(0, s.trimmedBuffer - (spoil - fromRaw))
    s.log = pushLog(
      s,
      `Lagerdruck: −${lager.toFixed(0)} € Kosten, ${spoil.toFixed(0)} g Verderb (über ${lagerLimit.toLocaleString('de-DE')} g · ${s.cscs.length} CSC).`,
      'warn',
    )
  }

  const inDebt = s.vereinKasse < 0
  let expenseMult = inDebt ? 0.18 : 1
  if (inDebt && hasShady(s, 'steuerpool')) expenseMult *= 0.9
  // Offline: Löhne/Miete nicht voll weiterlaufen lassen, während Fees gedrosselt sind
  if (offlineDamp) expenseMult *= Math.max(RATES.offlineLateFeeMult, feeMult)

  // Büro-Automation (ersetzt manuelles Stammtisch/Satzung-Klicken)
  if (hasShady(s, 'auto_stammtisch')) {
    s.vertrauen = clamp(s.vertrauen + AUTO_OFFICE.stammtischTrustPerMonth, 0, 100)
    s.log = pushLog(
      s,
      `Auto-Stammtisch: Vertrauen +${AUTO_OFFICE.stammtischTrustPerMonth.toFixed(0)} %`,
      'info',
    )
  }
  // Struktur-Pflege: Basis immer, Notar-Bot zusätzlich
  {
    let spGain: number = AUTO_OFFICE.strukturPassivePerMonth
    if (hasShady(s, 'auto_satzung')) spGain += AUTO_OFFICE.satzungStrukturPerMonth
    if (offlineDamp) spGain = Math.max(1, Math.round(spGain * Math.max(0.35, skimMult)))
    if (spGain > 0) {
      s.strukturPunkte += spGain
      s.log = pushLog(
        s,
        hasShady(s, 'auto_satzung')
          ? `Struktur-Pflege + Notar-Bot: +${spGain} SP`
          : `Organigramm-Pflege: +${spGain} SP`,
        'info',
      )
    }
  }

  // Wages & rent from club
  let expenses = 0
  for (const def of STAFF) {
    const wage = s.staff[def.id] * def.wageMonat
    if (wage > 0) {
      expenses += wage
      expenseLines.push({
        label: `Scheinvertrag ${def.name} ×${s.staff[def.id]}`,
        amount: wage,
      })
    }
  }

  // Nur KI-Leitung kostet (kein Mitglied). Menschliche Vorstände/NPCs = Ehrenamt, 0 €.
  let kiWage = RATES.cscKiWageMonat
  if (hasShady(s, 'lead_ki_swarm')) kiWage *= 0.75
  let kiWageCount = 0
  for (const c of s.cscs) {
    if (c.manager === 'ki') {
      expenses += kiWage
      kiWageCount += 1
    }
  }
  if (kiWageCount > 0) {
    expenseLines.push({
      label: `KI-Leitung ×${kiWageCount}`,
      amount: kiWage * kiWageCount,
    })
  }

  const cells = clusterCellCount(s.shadyOwned)
  for (const room of s.rooms) {
    if (!room.unlocked) continue
    const def = GROW_ROOMS.find((g) => g.id === room.id)!
    let rent = def.baseRentMonat
    if (hasShady(s, 'prod_holding')) rent *= 0.8
    if (hasShady(s, 'parkplatz') && def.id !== 'keller') rent *= 0.95
    if (hasShady(s, 'nachbar_petzen') && def.id !== 'keller') rent *= 0.88
    if (hasShady(s, 'mariana_cluster_ops') && def.id !== 'keller') rent *= 0.85
    // Cluster: eine Halle, mehrere Zellen – Miete steigt unterproportional
    if (def.id !== 'keller' && cells > 1) rent *= clusterRentMult(cells)
    if (hasShady(s, 'immobilien') && !inDebt) {
      const inflated = rent * RATES.immobilienMultiplier
      const skim = (inflated - rent) * privatSkimMult
      if (skim > 0) {
        s.privatVermoegen += skim
        s.totalPrivatEver += skim
        privatLines.push({ label: `Immobilien-GmbH (${def.name})`, amount: skim })
        if (offlineDamp) s.log = pushLog(s, LOG_TEMPLATES.siphon(skim, 'Immobilien-GmbH'), 'shady')
        else monthHighlights.push('Immobilien-Siphon')
      }
      expenses += inflated
      expenseLines.push({ label: `Miete inflated ${def.name}`, amount: inflated })
    } else {
      const paid = room.saveOnVent ? rent * 0.7 : rent
      expenses += paid
      expenseLines.push({
        label: `Miete ${def.name}${room.saveOnVent ? ' (Vent-Rabatt)' : ''}`,
        amount: paid,
      })
    }
  }
  if (hasShady(s, 'software')) {
    const soft = Math.max(0, s.cscs.length - 1) * RATES.softwareFeePerZweig
    expenses += soft
    if (soft > 0) expenseLines.push({ label: 'Software-Lizenz-GmbH', amount: soft })
    if (!inDebt && soft > 0) {
      const softPrivat = soft * 0.75 * privatSkimMult
      if (softPrivat > 0) {
        s.privatVermoegen += softPrivat
        s.totalPrivatEver += softPrivat
        privatLines.push({ label: 'Software-Lizenz → Privat', amount: softPrivat })
        if (offlineDamp) s.log = pushLog(s, LOG_TEMPLATES.siphon(softPrivat, 'Software-Lizenz-GmbH'), 'shady')
        else monthHighlights.push('Software-Siphon')
      }
    }
  }

  // Malta Members Holding fees
  if (hasShady(s, 'malta_fees') && !inDebt) {
    let maltaPer = RATES.maltaFeePerMemberMonat
    if (hasShady(s, 'malta_empire')) maltaPer *= 1 + s.cscs.length * 0.015
    const malta = payingMembers * maltaPer
    expenses += malta
    if (malta > 0) expenseLines.push({ label: 'Malta Members Holding', amount: malta })
    const maltaPrivat = malta * 0.75 * privatSkimMult
    if (maltaPrivat > 0) {
      s.privatVermoegen += maltaPrivat
      s.totalPrivatEver += maltaPrivat
      privatLines.push({ label: 'Malta → Privat', amount: maltaPrivat })
      if (offlineDamp) s.log = pushLog(s, LOG_TEMPLATES.maltaFee(maltaPrivat), 'shady')
      else monthHighlights.push('Malta-Gebühren')
    }
  }

  // Medizinal-/Siegel-/Pannenhilfe-Plattformen (Verein zahlt, Privat kassiert)
  if (!inDebt) {
    if (hasShady(s, 'knospendoc')) {
      const platFee = payingMembers * RATES.knospendocFeePerMember
      expenses += platFee
      if (platFee > 0) expenseLines.push({ label: 'KnospenDoc', amount: platFee })
      const privatCut = platFee * 0.72 * privatSkimMult
      if (privatCut > 0) {
        s.privatVermoegen += privatCut
        s.totalPrivatEver += privatCut
        privatLines.push({ label: 'KnospenDoc → Privat', amount: privatCut })
        if (offlineDamp) {
          s.log = pushLog(s, LOG_TEMPLATES.siphon(privatCut, 'KnospenDoc Telemedizin'), 'shady')
        }
      }
    }
    if (hasShady(s, 'europa_standard')) {
      const platFee = payingMembers * RATES.europaStandardFeePerMember
      expenses += platFee
      if (platFee > 0) expenseLines.push({ label: 'Europa-Standard™', amount: platFee })
      const privatCut = platFee * 0.7 * privatSkimMult
      if (privatCut > 0) {
        s.privatVermoegen += privatCut
        s.totalPrivatEver += privatCut
        privatLines.push({ label: 'Europa-Standard™ → Privat', amount: privatCut })
        if (offlineDamp) {
          s.log = pushLog(s, LOG_TEMPLATES.siphon(privatCut, 'Europa-Standard™-Siegel'), 'shady')
        }
      }
    }
    if (hasShady(s, 'cannabis_adac')) {
      const platFee = payingMembers * RATES.cannabisAdacFeePerMember
      expenses += platFee
      if (platFee > 0) expenseLines.push({ label: 'ADAC für Cannabis', amount: platFee })
      const privatCut = platFee * 0.72 * privatSkimMult
      if (privatCut > 0) {
        s.privatVermoegen += privatCut
        s.totalPrivatEver += privatCut
        privatLines.push({ label: 'ADAC/GrünPannenhilfe → Privat', amount: privatCut })
        if (offlineDamp) {
          s.log = pushLog(
            s,
            LOG_TEMPLATES.siphon(privatCut, 'ADAC für Cannabis / GrünPannenhilfe'),
            'shady',
          )
        }
      }
    }
  }

  const expensesBeforeMult = expenses
  expenses *= expenseMult
  if (expenseMult < 0.999) {
    calcNotes.push(`Ausgaben-Multiplikator ×${expenseMult.toFixed(2)} (Notbetrieb/Offline)`)
    expenseLines.push({
      label: `Anpassung ×${expenseMult.toFixed(2)}`,
      amount: expenses - expensesBeforeMult,
    })
  }
  // Offline oder knappe Kasse: Ausgaben an Beiträge koppeln (kein AFK-Ruin)
  if (offlineDamp || s.vereinKasse < 5_000) {
    const cap = Math.max(0, fee) * (offlineDamp ? 0.92 : 0.85)
    if (expenses > cap) {
      calcNotes.push(
        offlineDamp
          ? `Ausgaben auf ${(cap).toFixed(0)} € gedeckelt (Offline)`
          : `Ausgaben auf ${(cap).toFixed(0)} € gedeckelt (Kasse < 5.000 €)`,
      )
      expenseLines.push({ label: 'Kassenschutz-Deckel', amount: cap - expenses })
      expenses = cap
    }
  }
  if (inDebt) {
    calcNotes.push('Notbetrieb: Ausgaben stark gedrosselt')
    s.log = pushLog(
      s,
      'Notbetrieb: Ausgaben stark gedrosselt, kein Siphon, Beitragszuschlag – Kasse soll wieder grün werden.',
      'warn',
    )
  }

  s.vereinKasse -= expenses
  if (s.vereinKasse < 0) {
    s.vertrauen = clamp(s.vertrauen - (offlineDamp ? 0.25 : 1.2), 0, 100)
    s.vereinKasse = Math.max(RATES.kasseHardFloor, s.vereinKasse)
  }

  const rate = siphonRate(s)
  let reserve = RATES.kasseSiphonReserve
  if (hasShady(s, 'kasse_lock')) reserve += 8_000
  // Offline/AFK: gedämpfter Netz-Siphon (Imperium sonst ohne Haupt-Privatkanal)
  if (rate > 0 && s.vereinKasse > reserve) {
    let skim = (s.vereinKasse - reserve) * rate
    if (offlineDamp) {
      skim *= Math.max(0.14, skimMult * 0.55)
      calcNotes.push(
        `AFK-Netz-Siphon ×${Math.max(0.14, skimMult * 0.55).toFixed(2)} (Tab/Offline)`,
      )
    }
    if (skim >= 1) {
      s.vereinKasse -= skim
      s.privatVermoegen += skim
      s.totalPrivatEver += skim
      privatLines.push({
        label: offlineDamp
          ? 'Berater-/Vorstand-/Strohmann-Netz (AFK)'
          : 'Berater-/Vorstand-/Strohmann-Netz',
        amount: skim,
      })
      if (!offlineDamp) monthHighlights.push('Netz-Siphon')
      else if (offlineDamp) {
        s.log = pushLog(
          s,
          LOG_TEMPLATES.siphon(skim, 'Netz-Siphon (AFK/Tab)'),
          'shady',
        )
      }
    }
  }

  // Inkasso (Netz-Effizienz: ein Club ohne Filialen = schwaches Inkasso-Imperium)
  if (s.staff.inkasso > 0) {
    const unhappy = Math.max(0, (100 - s.vertrauen) / 100)
    const amount =
      s.staff.inkasso *
      RATES.inkassoFeePerMember *
      Math.max(5, Math.floor(s.mitglieder * 0.02 * unhappy)) *
      (hasShady(s, 'mahnwesen') ? 1.5 : 1) *
      (hasShady(s, 'loyalitytrap') ? 1.25 : 1) *
      (0.55 + 0.45 * netEff)
    s.privatVermoegen += amount
    s.totalPrivatEver += amount
    if (amount > 0) privatLines.push({ label: 'Inkasso-Büro', amount })
    s.vertrauen = clamp(
      s.vertrauen -
        1.5 *
          s.staff.inkasso *
          (hasShady(s, 'loyalitytrap') ? 0.6 : 1) *
          (offlineDamp ? Math.max(0.1, skimMult) : 1),
      0,
      100,
    )
    if (offlineDamp) s.log = pushLog(s, LOG_TEMPLATES.inkasso(amount), 'shady')
  }

  // Trust systems (Malta + leadership)
  let trustGain = 0
  if (hasShady(s, 'malta_passport')) trustGain += RATES.maltaTrustBonusMonat * 0.5
  if (hasShady(s, 'malta_loyalty')) trustGain += RATES.maltaTrustBonusMonat
  if (hasShady(s, 'mv_light')) trustGain += 0.6
  if (hasShady(s, 'warteliste')) trustGain += 0.4
  if (hasShady(s, 'cannabis_adac')) trustGain += 0.4
  if (hasShady(s, 'gemeinschaftskueche')) trustGain += 0.6
  if (hasShady(s, 'mariana_cluster_ops')) trustGain += 0.4
  const loyalCount = s.cscs.filter((c) => c.manager === 'loyal').length
  trustGain += loyalCount * RATES.cscLoyalTrustBonus * (hasShady(s, 'lead_loyal_train') ? 1.25 : 1)
  s.vertrauen = clamp(s.vertrauen + trustGain, 0, 100)

  // KI suspicion drip
  const kiCount = s.cscs.filter((c) => c.manager === 'ki').length
  if (kiCount > 0) {
    s.verdacht = clamp(
      s.verdacht + kiCount * RATES.cscKiVerdachtMonat * (hasShady(s, 'lead_ki_ops') ? 0.85 : 1),
      0,
      100,
    )
  }
  if (hasShady(s, 'pr_schild')) {
    s.verdacht = clamp(s.verdacht - 0.4, 0, 100)
  }

  // Offshore + Malta vault: weiches Compound mit Softcap (kein Overnight-e40)
  if (hasShady(s, 'offshore') && s.privatVermoegen > 0) {
    const growth = privatCompoundGain(s.privatVermoegen, RATES.offshoreGrowthRate)
    s.privatVermoegen += growth
    s.totalPrivatEver += growth
    if (growth > 0.5) privatLines.push({ label: 'Offshore-Zinsen', amount: growth })
  }
  if (hasShady(s, 'malta_vault') && s.privatVermoegen > 0) {
    const growth = privatCompoundGain(s.privatVermoegen, RATES.maltaVaultGrowthRate)
    s.privatVermoegen += growth
    s.totalPrivatEver += growth
    if (growth > 0.5) privatLines.push({ label: 'Malta-Vault-Zinsen', amount: growth })
  }

  // Mid/Late-Moneysink: nur vom Monatsgewinn — Bestand bleibt unangetastet
  {
    const monthPrivatGain = Math.max(0, s.privatVermoegen - privatBefore)
    let audit = privatAuditSink(s.privatVermoegen)
    if (offlineDamp) audit *= Math.max(0.1, skimMult)
    // Nie mehr als Anteil am Gewinn; bei 0 Gewinn → 0 Rücklage (kein Substanzfraß)
    audit = Math.min(audit, monthPrivatGain * RATES.privatAuditMaxShareOfGain)
    if (audit >= 1 && monthPrivatGain > 0) {
      s.privatVermoegen = Math.max(privatBefore, s.privatVermoegen - audit)
      privatLines.push({ label: 'Betriebsprüfungs-Rücklage', amount: -audit })
      calcNotes.push('Prüfungsrücklage nur vom Monats-Privatgewinn (Bestand sicher)')
      if (!offlineDamp) {
        s.log = pushLog(
          s,
          `Betriebsprüfungs-Rücklage: −${formatEuro(audit)} vom Monatsgewinn (Bestand bleibt).`,
          'money',
        )
      }
    }
  }

  // Lawyer quit check
  if (s.staff.anwalt > 0 && !s.lawyerQuit && s.shadyLevel >= LAWYER_QUIT_SHADY_LEVEL) {
    s.lawyerQuit = true
    s.staff = { ...s.staff, anwalt: 0 }
    s.log = pushLog(s, LOG_TEMPLATES.lawyerQuit(), 'crisis')
    s.verdacht = clamp(s.verdacht + 5, 0, 100)
  }

  // Passives CSC-Wachstum (langsamer); ohne Vorstand = kein Wachstum
  s.cscs = s.cscs.map((c) => {
    if (!clubCanOperate(c)) return c
    let add = RATES.cscPassiveMembersNone
    if (c.hasStrohmann) add += 1
    if (hasShady(s, 'csc_franchise')) add += RATES.networkPassiveBonus
    if (c.manager === 'player') {
      add += RATES.cscPassiveMembersPlayer
      if (s.vertrauen > 60) add += 1
    } else if (c.manager === 'loyal') {
      const npc = s.npcs.find((n) => n.id === c.managerNpcId)
      add +=
        RATES.cscPassiveMembersLoyal +
        Math.max(0, Math.floor(vorstandGrowthBonus(npc) / 2)) +
        (hasShady(s, 'lead_loyal_network') ? 1 : 0)
      // Automatisierte Akquise durch Vorstand
      add += Math.max(0, Math.floor((npc?.geistig ?? 20) / 35))
    } else if (c.manager === 'ki') {
      add +=
        RATES.cscPassiveMembersKi +
        (hasShady(s, 'lead_ki_ops') ? 1 : 0) +
        (hasShady(s, 'lead_ki_swarm') ? 1 : 0)
    }
    return { ...c, members: clampCscMembers(c.members + add) }
  })
  s.mitglieder = syncMitgliederFromClubs(s.cscs)

  // Vorstand/KI managt Personal des eigenen CSC
  s = autoManageCscStaff(s)

  // Hoher StA-Verdacht: Strafen & Druck (an Beiträge koppeln – sonst Death-Spiral)
  if (s.verdacht >= RATES.verdachtDangerAt) {
    const over = s.verdacht - RATES.verdachtDangerAt
    let fine = RATES.verdachtDangerFineBase + over * RATES.verdachtDangerFinePerPoint
    if (offlineDamp) fine *= Math.max(0.06, skimMult * 0.35)
    // Strafe darf Monatsbeiträge nicht sprengen (war der Savegame-Stuck)
    const fineCap = Math.max(40, fee * RATES.verdachtFineFeeCap)
    fine = Math.min(fine, fineCap)
    s.vereinKasse -= fine
    let drain = Math.max(
      0,
      Math.floor(totalEmpireMembers(s.cscs) * RATES.verdachtDangerMemberFrac),
    )
    if (offlineDamp) drain = Math.max(0, Math.floor(drain * Math.max(0.05, skimMult * 0.25)))
    if (drain < 1 && !offlineDamp) drain = 1
    let left = drain
    s.cscs = s.cscs.map((c) => {
      if (left <= 0 || c.members <= 5) return c
      const lose = Math.min(left, Math.max(0, c.members - 5))
      left -= lose
      return { ...c, members: clampCscMembers(c.members - lose) }
    })
    s.mitglieder = syncMitgliederFromClubs(s.cscs)
    s.vertrauen = clamp(s.vertrauen - (offlineDamp ? 0.4 : 2), 0, 100)
    s.log = pushLog(
      s,
      `StA-Druck (Verdacht ${s.verdacht.toFixed(0)}): −${fine.toFixed(0)} € Strafe` +
        (drain - left > 0 ? `, −${drain - left} Mitglieder` : '') +
        '.',
      'crisis',
    )
  }
  // Notkühlung: knappe Kasse + hoher Verdacht → leichter Abbau (sonst nie erholbar)
  if (
    s.vereinKasse < RATES.verdachtEmergencyCoolAtKasse &&
    s.verdacht > RATES.verdachtWarnAt
  ) {
    const cool =
      RATES.verdachtEmergencyCoolPerMonth * (offlineDamp ? Math.max(0.4, skimMult) : 1)
    s.verdacht = clamp(s.verdacht - cool, 0, 100)
  }
  if (s.verdacht >= RATES.verdachtRaidAt) {
    if (offlineDamp) {
      // Offline: keine Voll-Razzia (sonst Save tot)
      s.verdacht = clamp(s.verdacht - 2, RATES.verdachtDangerAt, 100)
      s.log = pushLog(
        s,
        'Razzia-Risiko offline nur als Aktennotiz – Verdacht leicht gesenkt.',
        'warn',
      )
    } else {
      const stock = s.cannabisVorrat + s.trimmedBuffer
      const seized = stock * RATES.verdachtRaidStockFrac
      let raw = s.cannabisVorrat
      let trim = s.trimmedBuffer
      let left = seized
      const fromTrim = Math.min(trim, left)
      trim -= fromTrim
      left -= fromTrim
      raw = Math.max(0, raw - left)
      s.cannabisVorrat = raw
      s.trimmedBuffer = Math.max(0, trim)
      const raidFine = Math.min(RATES.verdachtRaidFine, Math.max(100, fee * 1.2))
      s.vereinKasse -= raidFine
      s.vertrauen = clamp(s.vertrauen - 8, 0, 100)
      s.log = pushLog(
        s,
        `Razzia bei Verdacht 100: −${raidFine.toFixed(0)} €, ${seized.toFixed(0)} g beschlagnahmt.`,
        'crisis',
      )
    }
  }

  // Charge quality → trust (offline stark dämpfen, sonst −4 × 100 Monate)
  if (s.chargeQuality >= 75) {
    s.vertrauen = clamp(
      s.vertrauen + QUALITY_RATES.trustFromGoodPerMonth * (offlineDamp ? Math.max(0.25, skimMult) : 1),
      0,
      100,
    )
  } else if (s.chargeQuality < 40) {
    s.vertrauen = clamp(
      s.vertrauen -
        QUALITY_RATES.trustFromBadPerMonth * (offlineDamp ? Math.max(0.12, skimMult) : 1),
      0,
      100,
    )
  }

  // PR-Barometer: passive Quellen − langsamer Decay (offline stark gedämpft)
  let prPassive = PR_RATES.passiveBase
  if (s.vertrauen >= PR_RATES.passiveFromTrustAt) prPassive += PR_RATES.passiveFromTrust
  if (hasShady(s, 'pr_hotline')) prPassive += PR_RATES.passiveFromHotline
  if (hasShady(s, 'pr_schild')) prPassive += PR_RATES.passiveFromSchild
  if (s.staff.anwalt > 0 && !s.lawyerQuit) prPassive += PR_RATES.passiveFromLawyer
  let prDecay = PR_RATES.barometerDecayPerMonth
  if (offlineDamp) {
    prDecay *= Math.max(PR_RATES.offlineDecayMult * 0.5, feeMult * PR_RATES.offlineDecayMult)
    prPassive *= Math.max(0.35, feeMult)
  }
  s.prBarometer = tickPrBarometer(s.prBarometer, prPassive, prDecay)

  // Season rotation
  s.seasonMonthsLeft -= 1
  if (s.seasonMonthsLeft <= 0) {
    const next = rollNextSeason(s.seasonId)
    s.seasonId = next.id
    s.seasonMonthsLeft = next.months
    const def = getSeason(s)
    s.log = pushLog(s, `Saisonwechsel: ${def.name} – ${def.description}`, 'info')
  }

  // Rival clubs – live: Mini-Entscheidung statt stillem Log
  if (!offlineDamp && totalEmpireMembers(s.cscs) >= RIVAL_RATES.unlockAtMitglieder) {
    if (!s.activeRivalEvent && s.rivals.length < RIVAL_RATES.maxRivals && Math.random() < 0.25) {
      const rival = spawnRival(s.rivals)
      if (rival) {
        s.rivals = [...s.rivals, rival]
        s.activeRivalEvent = {
          rivalId: rival.id,
          rivalName: rival.name,
          kind: 'spawn',
          endsAt: Date.now() + 22_000,
        }
        playSting('rival', s.settings.soundEnabled)
        monthHighlights.push(`Rivale ${rival.name} aufgetaucht`)
      }
    } else if (
      !s.activeRivalEvent &&
      s.rivals.length > 0 &&
      Math.random() < RIVAL_RATES.stealChancePerMonth
    ) {
      const thief = s.rivals[Math.floor(Math.random() * s.rivals.length)]
      const stolen =
        RIVAL_RATES.stealMembersMin +
        Math.floor(Math.random() * (RIVAL_RATES.stealMembersMax - RIVAL_RATES.stealMembersMin + 1)) *
          thief.power
      const target = pickRandomOperableClub(s.cscs)
      if (target && target.members > 8) {
        const lost = Math.min(target.members - 5, stolen)
        if (lost > 0) {
          s.activeRivalEvent = {
            rivalId: thief.id,
            rivalName: thief.name,
            kind: 'steal',
            pendingLoss: lost,
            targetCscId: target.id,
            targetName: target.name,
            endsAt: Date.now() + 22_000,
          }
          playSting('rival', s.settings.soundEnabled)
          monthHighlights.push(`${thief.name} droht mit Abwerbung (${lost})`)
        }
      }
    }
  }

  // Blackbox countdown
  if (s.blackboxMonthsLeft > 0) {
    s.blackboxMonthsLeft -= 1
    if (s.blackboxMonthsLeft === 0) {
      s.log = pushLog(s, 'Blackbox-Fenster geschlossen. Siphon-Bonus weg, Timer wieder normal.', 'shady')
    }
  }

  // Weekly highscore (Privat-Delta dieser ISO-Woche)
  const week = loadWeekly()
  const delta = Math.max(0, s.privatVermoegen - (s.weeklyPrivatStart || 0))
  if (delta > week.bestPrivatDelta || s.privatVermoegen > week.bestPrivatEnd) {
    saveWeekly({
      week: week.week,
      bestPrivatDelta: Math.max(week.bestPrivatDelta, delta),
      bestPrivatEnd: Math.max(week.bestPrivatEnd, s.privatVermoegen),
      runs: week.runs,
    })
  }

  // Victory check · 1 Mrd Privat
  if (!s.victoryReached && s.privatVermoegen >= GOAL_PRIVAT) {
    s.victoryReached = true
    s.victoryModal = 'billion'
    s.log = pushLog(s, LOG_TEMPLATES.victory(), 'shady')
    playSting('victory', s.settings.soundEnabled)
    const toast = withToast(s, '🏆 1 Mrd. Privatvermögen – Imperium erreicht!', 'shady')
    s.uiToast = toast.uiToast
    s.toastQueue = toast.toastQueue
  }

  s = trackPeakVerdacht(s)
  // Meilenstein-Lore
  s = unlockLore(s, loreIdsForRefs('milestone', s.claimedMilestones))

  const privatSkim = Math.max(0, s.privatVermoegen - privatBefore)
  if (offline) {
    accumulateOfflineMonth({
      fee,
      expenses,
      privatSkim,
      feeLines,
      expenseLines,
      privatLines,
      calcNotes,
    })
  } else if (!offlineDamp) {
    s.monthsPlayed = (s.monthsPlayed ?? 0) + 1
    if (privatSkim > 50) monthHighlights.unshift(`Privat +${privatSkim.toFixed(0)} €`)
    if (s.verdacht >= RATES.verdachtWarnAt) monthHighlights.push(`StA ${s.verdacht.toFixed(0)}%`)
    const sortDesc = (lines: MonthlyReportLine[]) =>
      [...lines].filter((l) => Math.abs(l.amount) >= 0.5).sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
    s.monthlyReport = {
      monthIndex: s.monthsPlayed,
      fee,
      expenses,
      privatSkim,
      satireLine: rollMonthlySatire(),
      highlights: monthHighlights.slice(0, 5),
      feeLines: sortDesc(feeLines),
      expenseLines: sortDesc(expenseLines),
      privatLines: sortDesc(privatLines),
      calcNotes,
    }
    s.log = pushLog(
      s,
      `Monatsabschluss #${s.monthsPlayed}: +${fee.toFixed(0)} € Beiträge, −${expenses.toFixed(0)} € Kosten, Privat +${privatSkim.toFixed(0)} €.`,
      'money',
    )
    playSting('month', s.settings.soundEnabled)
  }

  s = syncUnlockedAchievements(s)
  return s
}

function persist(state: GameState) {
  try {
    const {
      floating,
      offlineReport,
      prestigeOpen,
      victoryModal,
      clickPulse,
      uiToast,
      toastQueue,
      shareOpen,
      monthlyReport,
      activeRivalEvent,
      ...rest
    } = state
    void floating
    void offlineReport
    void prestigeOpen
    void victoryModal
    void clickPulse
    void uiToast
    void toastQueue
    void shareOpen
    void monthlyReport
    void activeRivalEvent
    // Wichtig: lastTick = letzte SIMULIERTE Zeit, nicht Date.now()
    // (sonst frisst Hintergrund-Autosave die Offline-Zeit auf Android/Chrome)
    localStorage.setItem(SAVE_KEY, JSON.stringify(rest))
  } catch {
    /* ignore quota */
  }
}

let toastSeq = 1
function makeToast(text: string, tone: UiToast['tone'] = 'info'): UiToast {
  return { id: toastSeq++, text, tone }
}

/** Queue instead of overwrite when a toast is already visible. */
function withToast(
  s: { uiToast: UiToast | null; toastQueue: UiToast[] },
  text: string,
  tone: UiToast['tone'] = 'info',
): Pick<GameState, 'uiToast' | 'toastQueue'> {
  const t = makeToast(text, tone)
  if (!s.uiToast) return { uiToast: t, toastQueue: s.toastQueue }
  return { uiToast: s.uiToast, toastQueue: [...s.toastQueue, t].slice(-5) }
}

function pushScoutHistory(
  s: GameState,
  entry: Omit<ScoutHistoryEntry, 'ts'> & { ts?: number },
): GameState {
  const row: ScoutHistoryEntry = { ts: entry.ts ?? Date.now(), ...entry }
  const scoutHistory = [row, ...s.scoutHistory].slice(0, 20)
  return { ...s, scoutHistory }
}

function bumpScoutLifetime(
  s: GameState,
  patch: Partial<ScoutLifetime>,
): ScoutLifetime {
  return {
    attempts: s.scoutLifetime.attempts + (patch.attempts ?? 0),
    finds: s.scoutLifetime.finds + (patch.finds ?? 0),
    kandidaten: s.scoutLifetime.kandidaten + (patch.kandidaten ?? 0),
    blocked: s.scoutLifetime.blocked + (patch.blocked ?? 0),
  }
}

function unlockLore(s: GameState, ids: string[]): GameState {
  if (ids.length === 0) return s
  const have = new Set(s.unlockedLore)
  let changed = false
  for (const id of ids) {
    if (!have.has(id)) {
      have.add(id)
      changed = true
    }
  }
  return changed ? { ...s, unlockedLore: [...have] } : s
}

function trackPeakVerdacht(s: GameState): GameState {
  if (s.verdacht <= s.peakVerdacht) return s
  return { ...s, peakVerdacht: s.verdacht }
}

export const useGameStore = create<Store>((set, get) => ({
  ...createInitialState(),

  init: () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        const migrated = migrateSave(parsed)
        if (migrated) {
          logSeq = Math.max(logSeq, ...migrated.log.map((l) => l.id), 1) + 1
          set(migrated)
          return
        }
      }
    } catch {
      /* fresh */
    }
    set(createInitialState())
  },

  tick: () => {
    const state = get()
    const now = Date.now()
    const elapsed = now - state.lastTick
    // Langer Hintergrund: Offline-Catch-up (Browser drosselt Tabs oft >15–30s)
    if (elapsed > 45_000) {
      get().resumeCatchUp()
      return
    }
    const dt = Math.min(elapsed, 5_000)
    if (dt < TICK_MS * 0.5) return

    // lastTick nur um simulierte dt vorrücken (nicht auf wall-clock springen)
    let s = applyDelta({ ...state, lastTick: state.lastTick + dt }, dt)
    s = tryPassiveScout(s, now)
    s = tryPassiveIllegalAd(s, now)

    // Random events (Krise / gut / Flavor) — Shady-Wellen: mehr Insider-Flavor bei hohem shadyLevel
    if (!s.activeCrisis && now - s.lastCrisisCheck > RATES.crisisCheckEveryMs) {
      s.lastCrisisCheck = now
      const shadyLv = s.shadyLevel ?? 0
      let chance = RATES.crisisChance
      if (s.chargeQuality < 40) chance += QUALITY_RATES.crisisBiasIfBad
      if (s.verdacht >= RATES.verdachtWarnAt) chance += 0.18
      if (s.verdacht >= RATES.verdachtDangerAt) chance += 0.22
      // Wellen: je tiefer im Firmengeflecht, desto öfter ploppen Events (v. a. Flavor)
      chance += Math.min(0.22, shadyLv * 0.035)
      const eventGate = s.mitglieder >= 25
      if (eventGate && Math.random() < chance) {
        const pool = CRISES.filter((c) => {
          if (c.id === 'labor' && !s.rooms.some((r) => r.unlocked && r.saveOnVent)) return false
          if (c.id === 'durchsuchung' && s.verdacht < 35) return false
          if (c.kind === 'crisis' && s.mitglieder < 40) return false
          // Autoritär-/Faschismus-Flavor erst ab etwas Shady (Welle 2+)
          if ((FASCISM_FLAVOR_IDS as readonly string[]).includes(c.id) && shadyLv < 2) return false
          return true
        })
        // Gewichtung: Verdacht → Krisen; Flavor gedämpft (nicht blockierend)
        const weighted: (typeof pool)[number][] = []
        for (const c of pool) {
          let w = 2
          if (c.kind === 'crisis') {
            w = s.verdacht >= RATES.verdachtWarnAt ? 3 : 2
          } else if (c.kind === 'good') {
            w = shadyLv >= 4 ? 1 : 2
          } else {
            // flavor: max Gewicht 3 – Rest als Toast, nicht Modal-Spam
            w = 1 + Math.min(2, Math.floor(shadyLv / 3))
            if ((FASCISM_FLAVOR_IDS as readonly string[]).includes(c.id)) {
              w += Math.min(1, Math.floor(shadyLv / 4))
            }
          }
          for (let i = 0; i < w; i++) weighted.push(c)
        }
        const crisis = weighted[Math.floor(Math.random() * weighted.length)]
        if (crisis) {
          if (crisis.kind === 'flavor') {
            // Stammtisch-Flavor: Toast (wegklickbar), kein blockierendes Modal, kein Log
            const t = withToast(s, `Stammtisch: ${crisis.title} – ${crisis.body.slice(0, 90)}${crisis.body.length > 90 ? '…' : ''}`, 'info')
            s.uiToast = t.uiToast
            s.toastQueue = t.toastQueue
            s = unlockLore(s, loreIdsForRefs('flavor', [crisis.id]))
            if (crisis.id === 'app_friedhof') s.appsBuried += 1
          } else {
            playSting('crisis', s.settings.soundEnabled)
            const secs =
              crisis.kind === 'crisis'
                ? effectiveCrisisCountdownSec(crisis.countdownSec, s)
                : crisis.countdownSec
            s.activeCrisis = {
              id: crisis.id,
              startedAt: now,
              endsAt: now + secs * 1000,
              countdownSec: secs,
            }
            const logLine =
              crisis.kind === 'good'
                ? LOG_TEMPLATES.eventGood(crisis.title)
                : LOG_TEMPLATES.crisis(crisis.title)
            s.log = pushLog(
              s,
              logLine,
              crisis.kind === 'crisis' ? 'crisis' : 'money',
            )
          }
        }
      }
    }

    // Event / Crisis timeout
    if (s.activeCrisis && now >= s.activeCrisis.endsAt) {
      const def = CRISES.find((c) => c.id === s.activeCrisis!.id)
      if (def) {
        if (def.kind === 'crisis') {
          const heat = hasShady(s, 'aktenkeller') ? 6 : 12
          s.verdacht = clamp(s.verdacht + heat, 0, 100)
          s.vertrauen = clamp(s.vertrauen - 8, 0, 100)
          s.log = pushLog(s, LOG_TEMPLATES.crisisTimeout(def.title), 'crisis')
        } else if (def.kind === 'good') {
          // Chance verpasst – nur winziger Trust-Tick
          s.vertrauen = clamp(s.vertrauen - 2, 0, 100)
          s.log = pushLog(s, LOG_TEMPLATES.eventTimeout(def.title), 'warn')
        }
      }
      s.activeCrisis = null
    }

    // Rivalen-Event Timeout = Ignorieren
    if (s.activeRivalEvent && now >= s.activeRivalEvent.endsAt) {
      const ev = s.activeRivalEvent
      if (ev.kind === 'steal' && ev.targetCscId && ev.pendingLoss) {
        s.cscs = s.cscs.map((c) =>
          c.id === ev.targetCscId
            ? { ...c, members: Math.max(5, c.members - (ev.pendingLoss ?? 0)) }
            : c,
        )
        s.mitglieder = syncMitgliederFromClubs(s.cscs)
        s.log = pushLog(
          s,
          `${ev.rivalName} wirbt ${ev.pendingLoss} Mitglieder von ${ev.targetName} ab (keine Reaktion).`,
          'warn',
        )
      }
      s.activeRivalEvent = null
    }

    s = trackPeakVerdacht(s)

    // 1-Mrd-Sieg auch zwischen Monatsabschlüssen (z. B. Straßenverkauf)
    if (!s.victoryReached && s.privatVermoegen >= GOAL_PRIVAT) {
      s.victoryReached = true
      s.victoryModal = 'billion'
      s.log = pushLog(s, LOG_TEMPLATES.victory(), 'shady')
      playSting('victory', s.settings.soundEnabled)
      const toast = withToast(s, '🏆 1 Mrd. Privatvermögen – Imperium erreicht!', 'shady')
      s.uiToast = toast.uiToast
      s.toastQueue = toast.toastQueue
    }

    // Achievements gedrosselt (nicht jeden Tick)
    const lastAch = s.cooldowns.achievementSyncAt ?? 0
    if (now - lastAch > 8_000) {
      s = syncUnlockedAchievements(s)
      s.cooldowns = { ...s.cooldowns, achievementSyncAt: now }
    }

    if (now - s.lastSave > AUTOSAVE_MS) {
      s.lastSave = now
      persist(s)
    }

    set(s)
  },

  setTab: (tab) => set({ activeTab: tab }),

  setActiveCsc: (cscId) => {
    const s = get()
    if (!s.cscs.some((c) => c.id === cscId)) return
    set({ activeCscId: cscId })
  },

  clickWerbung: (x = 50, y = 50) => {
    const s = get()
    const now = Date.now()
    if ((s.cooldowns.werbung ?? 0) > now) return
    const open = s.cscs.filter((c) => clubCanOperate(c) && c.members < MAX_MEMBERS_PER_CSC)
    if (open.length === 0) {
      set({
        uiToast: makeToast(
          `Alle CSCs voll (${MAX_MEMBERS_PER_CSC}). Neuen CSC gründen.`,
          'warn',
        ),
      })
      return
    }

    const hits = resolveAkquiseWave(s)
    if (hits.length === 0) return
    const next = applyAkquiseHits(s, hits)
    const totalN = hits.reduce((a, h) => a + h.n, 0)
    const totalToken = hits.reduce((a, h) => a + h.token, 0)
    const crit = hits.some((h) => h.critical)
    const label =
      hits.length === 1
        ? crit
          ? `Kritisch! +${hits[0].n} → ${hits[0].clubName}`
          : `+${hits[0].n} → ${hits[0].clubName}`
        : `+${totalN} → ${hits.length} Clubs`
    const floating: FloatingNumber[] = [
      {
        id: floatSeq++,
        x,
        y,
        text: label,
        color: crit ? '#fbbf24' : '#10b981',
      },
      {
        id: floatSeq++,
        x: x + 8,
        y: y - 12,
        text: `+${totalToken.toFixed(0)} €`,
        color: '#34d399',
      },
    ]

    const cd =
      CLICK_ACTIONS.werbung.cooldownMs * akquiseCooldownMult(s.shadyOwned, s.cscs.length)
    const clubNames = hits.map((h) => `${h.clubName} +${h.n}`).join(', ')
    set({
      mitglieder: next.mitglieder,
      cscs: next.cscs,
      vereinKasse: next.vereinKasse,
      cooldowns: { ...s.cooldowns, werbung: now + cd },
      log: pushLog(
        s,
        crit || hits.length > 1
          ? `Akquise (${s.cscs.length} CSC): ${clubNames}. Token +${totalToken.toFixed(0)} €.`
          : LOG_TEMPLATES.clickWerbung(hits[0].n, hits[0].token, hits[0].clubName),
        'money',
      ),
      floating: [...floating, ...s.floating].slice(0, 20),
      clickPulse: s.clickPulse + 1,
      uiToast: crit
        ? makeToast(`Starke Akquise · ${totalN} Mitgl.`, 'shady')
        : hits.length > 1
          ? makeToast(`Akquise · ${hits.length} Clubs`, 'info')
          : s.uiToast,
    })
  },

  clickStammtisch: () => {
    const s = get()
    const now = Date.now()
    if ((s.cooldowns.stammtisch ?? 0) > now) {
      const left = Math.ceil(((s.cooldowns.stammtisch ?? 0) - now) / 1000)
      set({ uiToast: makeToast(`Nächster Stammtisch in ${left}s.`, 'warn') })
      return
    }
    let gain = RATES.clickVertrauenGain
    if (hasShady(s, 'auto_stammtisch')) gain += 1
    if (hasShady(s, 'rhetorik')) gain += 1
    set({
      vertrauen: clamp(s.vertrauen + gain, 0, 100),
      cooldowns: { ...s.cooldowns, stammtisch: now + CLICK_ACTIONS.stammtisch.cooldownMs },
      log: pushLog(s, LOG_TEMPLATES.clickStammtisch(gain), 'info'),
      uiToast: makeToast(`Stammtisch: Vertrauen +${gain}`, 'info'),
    })
  },

  clickSatzung: () => {
    const s = get()
    const now = Date.now()
    if ((s.cooldowns.satzung ?? 0) > now) {
      const left = Math.ceil(((s.cooldowns.satzung ?? 0) - now) / 1000)
      set({ uiToast: makeToast(`Nächste Satzungsfolie in ${left}s.`, 'warn') })
      return
    }
    const gain = RATES.satzungStrukturGain
    set({
      strukturPunkte: s.strukturPunkte + gain,
      cooldowns: { ...s.cooldowns, satzung: now + CLICK_ACTIONS.satzung.cooldownMs },
      log: pushLog(s, LOG_TEMPLATES.clickSatzung(gain), 'info'),
      uiToast: makeToast(`Satzung: +${gain} SP`, 'info'),
    })
  },

  unlockRoom: (roomId) => {
    const s = get()
    if (!s.cscs.some((c) => clubCanOperate(c))) return
    const def = GROW_ROOMS.find((r) => r.id === roomId)
    if (!def) return
    const room = s.rooms.find((r) => r.id === roomId)
    if (!room || room.unlocked) return
    const now = Date.now()
    const leaseCdUntil = s.cooldowns[roomLeaseCooldownKey(roomId)] ?? 0
    if (leaseCdUntil > now) {
      const leftMin = Math.ceil((leaseCdUntil - now) / 60_000)
      set({
        uiToast: makeToast(
          `${def.name} noch ${leftMin} Min. Sperre nach Abmietung.`,
          'warn',
        ),
      })
      return
    }
    const membersForGate = progressMitglieder({
      mitglieder: syncMitgliederFromClubs(s.cscs),
      peakMitglieder: s.peakMitglieder,
    })
    let cost = def.unlockCost
    if (hasShady(s, 'hall_rebate')) cost = Math.floor(cost * 0.75)
    if (hasShady(s, 'parkplatz')) cost = Math.floor(cost * 0.9)
    if (hasShady(s, 'baurecht_grau')) cost = Math.floor(cost * 0.7)
    if (membersForGate < def.unlockMitglieder || s.vereinKasse < cost) return
    set({
      vereinKasse: s.vereinKasse - cost,
      rooms: s.rooms.map((r) =>
        r.id === roomId
          ? { ...r, unlocked: true, progress: 0, saveOnVent: false, moldRiskVisual: 0 }
          : r,
      ),
      log: pushLog(s, LOG_TEMPLATES.unlockRoom(def.name), 'info'),
      uiToast: makeToast(`${def.name} angemietet`, 'info'),
    })
  },

  relinquishRoom: (roomId) => {
    const s = get()
    const def = GROW_ROOMS.find((r) => r.id === roomId)
    if (!def) return
    const room = s.rooms.find((r) => r.id === roomId)
    if (!room || !room.unlocked) return
    const now = Date.now()
    const cdMin = ROOM_RELINQUISH_COOLDOWN_MS / 60_000
    set({
      rooms: s.rooms.map((r) =>
        r.id === roomId
          ? {
              ...r,
              unlocked: false,
              progress: 0,
              saveOnVent: false,
              moldRiskVisual: 0,
            }
          : r,
      ),
      cooldowns: {
        ...s.cooldowns,
        [roomLeaseCooldownKey(roomId)]: now + ROOM_RELINQUISH_COOLDOWN_MS,
      },
      log: pushLog(s, LOG_TEMPLATES.relinquishRoom(def.name, cdMin), 'warn'),
      uiToast: makeToast(
        `${def.name} abgemietet · ${cdMin.toFixed(0)} Min. Sperre`,
        'warn',
      ),
    })
  },

  unlockStrain: (strainId) => {
    const s = get()
    const def = STRAINS.find((x) => x.id === strainId)
    if (!def || s.unlockedStrains.includes(strainId)) return
    if (s.vereinKasse < def.unlockCost) return
    set({
      vereinKasse: s.vereinKasse - def.unlockCost,
      unlockedStrains: [...s.unlockedStrains, strainId],
      log: pushLog(s, LOG_TEMPLATES.unlockStrain(def.name), 'info'),
    })
  },

  setRoomStrain: (roomId, strainId) => {
    const s = get()
    if (!s.unlockedStrains.includes(strainId)) return
    set({
      rooms: s.rooms.map((r) => (r.id === roomId ? { ...r, strainId, progress: 0 } : r)),
    })
  },

  toggleVent: (roomId) => {
    set((s) => ({
      rooms: s.rooms.map((r) =>
        r.id === roomId ? { ...r, saveOnVent: !r.saveOnVent } : r,
      ),
    }))
  },

  manualHarvest: (roomId) => {
    const s = get()
    if (!s.cscs.some((c) => clubCanOperate(c))) return
    const room = s.rooms.find((r) => r.id === roomId)
    const def = GROW_ROOMS.find((g) => g.id === roomId)
    if (!room || !def || !room.unlocked) return
    if (room.progress < RATES.manualHarvestMinProgress) {
      set({
        uiToast: makeToast(
          `Noch nicht erntereif (${(room.progress * 100).toFixed(0)} %).`,
          'warn',
        ),
      })
      return
    }
    const cycles = Math.max(1, Math.floor(room.progress))
    const harvested = harvestRoomYield(s, room, def, cycles)
    let next = harvested.next
    next = {
      ...next,
      rooms: next.rooms.map((r) =>
        r.id === roomId ? { ...r, progress: 0, moldRiskVisual: r.moldRiskVisual } : r,
      ),
      chargeQuality: applyQualityAfterHarvest(next.chargeQuality, {
        mold: harvested.molded,
        saveOnVent: room.saveOnVent,
        good: !harvested.molded && harvested.yieldG > 0,
      }),
      cannabisVorrat: next.cannabisVorrat + harvested.yieldG,
    }
    if (hasShady(next, 'quality_lab') && harvested.yieldG > 0) {
      next.chargeQuality = clamp(next.chargeQuality + 2, 0, 100)
    }
    if (room.strainId === 'goettinger') {
      next.vertrauen = clamp(next.vertrauen + 0.3 * cycles, 0, 100)
    }
    next.log = pushLog(
      next,
      `Manuelle Ernte: ${LOG_TEMPLATES.harvest(harvested.yieldG, def.name)}`,
      'info',
    )
    next.uiToast = makeToast(`+${harvested.yieldG.toFixed(0)} g geerntet`, 'info')
    set(next)
  },

  manualTrim: () => {
    const s0 = get()
    const now = Date.now()
    const s = completePipelineJob(s0, now)
    if (s !== s0) set(s)
    const cur = get()
    if (cur.pipelineJob) {
      set({
        uiToast: makeToast(
          cur.pipelineJob.kind === 'cure'
            ? 'Abpacken läuft noch – eine Station gleichzeitig.'
            : 'Ausgabe-Schicht läuft – erst fertig, dann abpacken.',
          'warn',
        ),
      })
      return
    }
    if (cur.cannabisVorrat < 1) {
      set({ uiToast: makeToast('Kein Roh-Vorrat zum Abpacken.', 'warn') })
      return
    }
    const ernteNpcs = cur.npcs.filter((n) => n.role === 'ernte')
    let amount = computeManualTrimGrams({
      shadyOwned: cur.shadyOwned,
      staffErnter: cur.staff.ernter,
      ernteNpcs,
    })
    amount = Math.min(cur.cannabisVorrat, amount)
    let duration = RATES.manualCureDurationMs
    if (hasShady(cur, 'cure_rack')) duration *= 0.8
    if (hasShady(cur, 'schere_waage')) duration *= 0.88
    if (hasShady(cur, 'quality_lab')) duration *= 0.92
    set({
      cannabisVorrat: cur.cannabisVorrat - amount,
      pipelineJob: {
        kind: 'cure',
        grams: amount,
        startedAt: now,
        endsAt: now + duration,
      },
      log: pushLog(
        cur,
        `Abpacken angesetzt: ${amount.toFixed(0)} g · ${(duration / 1000).toFixed(0)}s Station.`,
        'info',
      ),
      uiToast: makeToast(`Abpacken läuft · ${amount.toFixed(0)} g`, 'info'),
    })
  },

  manualDispense: () => {
    const s0 = get()
    const now = Date.now()
    const s = completePipelineJob(s0, now)
    if (s !== s0) set(s)
    const cur = get()
    if (cur.pipelineJob) {
      set({
        uiToast: makeToast(
          cur.pipelineJob.kind === 'dispense'
            ? 'Ausgabe läuft noch – eine Station gleichzeitig.'
            : 'Abpacken läuft – erst fertig, dann ausgeben.',
          'warn',
        ),
      })
      return
    }
    if (cur.trimmedBuffer < 1) {
      set({ uiToast: makeToast('Kein abgepackter Vorrat – erst abpacken.', 'warn') })
      return
    }
    const ausgabeNpcs = cur.npcs.filter((n) => n.role === 'ausgabe')
    let amount = computeManualDispenseGrams({
      shadyOwned: cur.shadyOwned,
      staffAusgabe: cur.staff.ausgabe,
      ausgabeNpcs,
    })
    amount = Math.min(cur.trimmedBuffer, amount)
    let duration = RATES.manualDispenseDurationMs
    if (hasShady(cur, 'ausgabe_desk')) duration *= 0.8
    if (hasShady(cur, 'ausgabe_247')) duration *= 0.85
    if (hasShady(cur, 'retail_flow')) duration *= 0.9
    if (hasShady(cur, 'schere_waage')) duration *= 0.92
    set({
      trimmedBuffer: cur.trimmedBuffer - amount,
      pipelineJob: {
        kind: 'dispense',
        grams: amount,
        startedAt: now,
        endsAt: now + duration,
      },
      log: pushLog(
        cur,
        `Ausgabe-Schicht: ${amount.toFixed(0)} g in Ausgabe · ${(duration / 1000).toFixed(0)}s.`,
        'info',
      ),
      uiToast: makeToast(`Ausgabe läuft · ${amount.toFixed(0)} g`, 'info'),
    })
  },

  manualScout: () => {
    const s = get()
    if (!hasShady(s, 'manual_scout') && !hasShady(s, 'auto_scout')) {
      set({
        uiToast: makeToast(
          'Zuerst Skill „Mitglieder-Scouting (manuell)“ im Büro-Pfad freischalten.',
          'warn',
        ),
      })
      return
    }
    const now = Date.now()
    if ((s.cooldowns.manualScout ?? 0) > now) {
      const left = Math.ceil(((s.cooldowns.manualScout ?? 0) - now) / 1000)
      set({ uiToast: makeToast(`Scout-Cooldown: noch ${left}s`, 'warn') })
      return
    }
    const target = pickScoutTargetCsc(s.cscs, s.npcs, s.activeCscId, s.shadyOwned)
    if (!target) {
      let next: GameState = {
        ...s,
        cooldowns: { ...s.cooldowns, manualScout: now + RATES.manualScoutCooldownMs },
        scoutLifetime: bumpScoutLifetime(s, { attempts: 1, blocked: 1 }),
      }
      next = pushScoutHistory(next, { source: 'manual', result: 'blocked' })
      set({
        ...next,
        log: pushLog(
          next,
          'Manuell-Scout: kein CSC mit freien Slots. Wegschicken oder wachsen.',
          'warn',
        ),
        ...withToast(next, 'Keine freien Mitarbeiter-Slots – Roster voll.', 'warn'),
      })
      return
    }
    const chance = Math.min(
      0.95,
      RATES.manualScoutChance *
        (hasShady(s, 'scout_radar') ? RATES.scoutRadarChanceMult : 1) *
        (1 + Math.max(0, s.cscs.length - 1) * 0.015),
    )
    if (Math.random() >= chance) {
      let next: GameState = {
        ...s,
        cooldowns: { ...s.cooldowns, manualScout: now + RATES.manualScoutCooldownMs },
        scoutLifetime: bumpScoutLifetime(s, { attempts: 1 }),
      }
      next = pushScoutHistory(next, { source: 'manual', result: 'miss' })
      set({
        ...next,
        log: pushLog(next, LOG_TEMPLATES.manualScoutMiss(), 'info'),
        ...withToast(next, 'Scout ohne Treffer', 'info'),
      })
      return
    }
    const batch = scoutBatchSize(s.cscs.length)
    let next: GameState = { ...s }
    const found: string[] = []
    let kandidaten = 0
    for (let i = 0; i < batch; i++) {
      const t = pickScoutTargetCsc(next.cscs, next.npcs, next.activeCscId, next.shadyOwned)
      if (!t) break
      const spawned = spawnScoutNpc(next, now + i, t)
      next = spawned.s
      if (spawned.npc.vorstandKandidat) kandidaten += 1
      found.push(
        `${spawned.npc.name}${spawned.npc.vorstandKandidat ? '★' : ''}→${t.name}`,
      )
      next = pushScoutHistory(next, {
        source: 'manual',
        result: 'hit',
        name: spawned.npc.name,
        kandidat: !!spawned.npc.vorstandKandidat,
      })
    }
    next = {
      ...next,
      cooldowns: {
        ...next.cooldowns,
        manualScout: now + RATES.manualScoutCooldownMs,
      },
      scoutLifetime: bumpScoutLifetime(s, {
        attempts: 1,
        finds: found.length,
        kandidaten,
      }),
    }
    if (found.length === 0) {
      set({
        ...next,
        log: pushLog(next, 'Manuell-Scout: Ziel weg – Slots voll.', 'warn'),
        ...withToast(next, 'Scout: keine freien Slots mehr', 'warn'),
      })
      return
    }
    set({
      ...next,
      log: pushLog(next, `${LOG_TEMPLATES.manualScout(found.join(', '))}`, 'info'),
      ...withToast(
        next,
        kandidaten > 0
          ? `Scout: ${found.length} Funde · ${kandidaten} Kandidat(en)`
          : `Scout: ${found.length} Fund(e)`,
        kandidaten > 0 ? 'shady' : 'info',
      ),
    })
  },

  hireStaff: (id) => {
    const s = get()
    const def = STAFF.find((x) => x.id === id)
    if (!def) return
    const owned = s.staff[id]
    if (owned >= def.max) return
    if (id === 'anwalt' && s.lawyerQuit) return
    if (id === 'verteidiger' && !s.lawyerQuit && s.staff.anwalt > 0) {
      // can still hire defense later; allow anytime after midgame
    }
    const cost = staffCost(def, owned)
    const payFrom = id === 'verteidiger' ? 'either' : 'kasse'
    if (payFrom === 'kasse' && s.vereinKasse < cost) return
    if (id === 'verteidiger' && s.vereinKasse < cost && s.privatVermoegen < cost) return

    let kasse = s.vereinKasse
    let privat = s.privatVermoegen
    if (id === 'verteidiger' && kasse < cost) {
      privat -= cost
    } else {
      kasse -= cost
    }

    set({
      vereinKasse: kasse,
      privatVermoegen: privat,
      staff: { ...s.staff, [id]: owned + 1 },
      log: pushLog(s, LOG_TEMPLATES.hire(def.name), 'info'),
    })
  },

  fireStaff: (id) => {
    const s = get()
    const def = STAFF.find((x) => x.id === id)
    if (!def) return
    const owned = s.staff[id] ?? 0
    if (owned <= 0) return
    set({
      staff: { ...s.staff, [id]: owned - 1 },
      log: pushLog(s, LOG_TEMPLATES.fireStaff(def.name), 'warn'),
      uiToast: makeToast(
        `${def.name} gekündigt · −${formatEuro(def.wageMonat)}/Mon`,
        'warn',
      ),
    })
  },

  setSkillPaySource: (source) => {
    set({ skillPaySource: source === 'privat' ? 'privat' : 'kasse' })
  },

  buyShady: (id) => {
    const s = get()
    const def = SHADY_UPGRADES.find((x) => x.id === id)
    if (!def || hasShady(s, id)) return
    if (def.requires?.some((r) => !hasShady(s, r))) return
    const members = syncMitgliederFromClubs(s.cscs)
    const progress = Math.max(s.peakMitglieder ?? 0, members)
    const tierNeed = skillTierUnlockAt(def.tier)
    if (progress < tierNeed) {
      set({
        uiToast: makeToast(
          `Tier ${def.tier} erst ab ${tierNeed.toLocaleString('de-DE')} Mitgliedern (Peak zählt).`,
          'warn',
        ),
      })
      return
    }
    if (def.unlockAtMitglieder && progress < def.unlockAtMitglieder) {
      set({
        uiToast: makeToast(
          `${def.name} erst ab ${def.unlockAtMitglieder.toLocaleString('de-DE')} Mitgliedern (Peak zählt).`,
          'warn',
        ),
      })
      return
    }

    const paySource = s.skillPaySource === 'privat' ? 'privat' : 'kasse'
    const cost = skillPayCost(def.cost, paySource, def.tier)
    if (paySource === 'kasse') {
      if (s.vereinKasse < cost) {
        set({
          uiToast: makeToast(
            `Vereinskasse zu knapp (${formatEuro(cost)}). Oder Privat mit ×${SKILL_PRIVAT_PAY_MULT} Tunneln.`,
            'warn',
          ),
        })
        return
      }
    } else if (s.privatVermoegen < cost) {
      set({
        uiToast: makeToast(
          `Privat zu knapp für Tunnel-Kauf (${formatEuro(cost)} = ×${SKILL_PRIVAT_PAY_MULT}).`,
          'warn',
        ),
      })
      return
    }

    let kasse = s.vereinKasse
    let privat = s.privatVermoegen
    if (paySource === 'kasse') kasse -= cost
    else privat -= cost

    const shadyLevel = s.shadyLevel + def.shadyPoints
    const nextOwned = [...s.shadyOwned, id]
    const payNote =
      paySource === 'privat'
        ? ` Privat getunnelt ×${SKILL_PRIVAT_PAY_MULT} (−${formatEuro(cost)}).`
        : ` Vereinskasse (−${formatEuro(cost)}).`
    const msg =
      id === 'auto_scout'
        ? `${LOG_TEMPLATES.shady(def.name)}${payNote} Passiv-Scout läuft (~alle 5 Min).`
        : id === 'manual_scout'
          ? `${LOG_TEMPLATES.shady(def.name)}${payNote} Manuell-Scout im Team-Tab (~10 Min CD).`
          : `${LOG_TEMPLATES.shady(def.name)}${payNote}`
    set({
      vereinKasse: kasse,
      privatVermoegen: privat,
      shadyOwned: nextOwned,
      shadyLevel,
      scoutUnlocked:
        nextOwned.includes('manual_scout') || nextOwned.includes('auto_scout'),
      lastPassiveScoutAt:
        id === 'auto_scout' ? Date.now() : s.lastPassiveScoutAt,
      lastIllegalAdAt: id === 'aq_illegal' ? Date.now() : s.lastIllegalAdAt,
      uiToast: makeToast(
        paySource === 'privat'
          ? `Skill aktiv (getunnelt ×${SKILL_PRIVAT_PAY_MULT}): ${def.name}`
          : `Skill aktiv: ${def.name}`,
        'shady',
      ),
      log: pushLog(s, msg, 'shady'),
    })
  },

  foundBranch: (mode = 'kandidat') => {
    const s = get()
    const useKi = mode === 'ki'
    const expansionAt =
      TABS.find((t) => t.id === 'expansion')?.unlockAtMitglieder ?? 500
    const progress = progressMitglieder({
      mitglieder: syncMitgliederFromClubs(s.cscs),
      peakMitglieder: s.peakMitglieder,
    })
    if (progress < expansionAt) {
      set({
        uiToast: makeToast(
          `CSC-Expansion erst ab ${expansionAt.toLocaleString('de-DE')} Mitgliedern (Peak zählt).`,
          'warn',
        ),
      })
      return
    }
    if (s.cscs.length >= MAX_VEREINE) {
      set({ uiToast: makeToast(`Maximum ${MAX_VEREINE} CSCs erreicht.`, 'warn') })
      return
    }

    const kasseCost = useKi
      ? branchFoundKiCost(s.cscs.length)
      : RATES.branchFoundCost
    const spCost = useKi ? RATES.branchStrukturCostKi : RATES.branchStrukturCost

    if (s.vereinKasse < kasseCost) {
      set({
        uiToast: makeToast(
          `${useKi ? 'KI-Gründung' : 'Gründung'} kostet ${formatEuro(kasseCost)} Vereinskasse.`,
          'warn',
        ),
      })
      return
    }
    if (s.strukturPunkte < spCost) {
      set({
        uiToast: makeToast(
          `Noch ${spCost - s.strukturPunkte} Struktur-Punkte fehlen.`,
          'warn',
        ),
      })
      return
    }

    let candidate: (typeof s.npcs)[0] | undefined
    if (!useKi) {
      candidate = s.npcs
        .filter((n) => n.role === 'idle' && isVorstandKandidat(n))
        .sort((a, b) => npcFitness(b, 'vorstand') - npcFitness(a, 'vorstand'))[0]
      if (!candidate) {
        set({
          uiToast: makeToast(
            'Kein freier Vorstandskandidat – oder teure KI-Gründung ohne Kandidat nutzen.',
            'warn',
          ),
        })
        return
      }
    }

    const slot = getBranchSlot(s.cscs.length)
    const club: CscClub = {
      id: `csc-${s.cscs.length}-${slot.id}`,
      cityId: slot.id,
      name: `CSC ${slot.name}`,
      region: slot.region,
      members: RATES.branchStartMembers,
      manager: useKi ? 'ki' : 'loyal',
      managerNpcId: useKi ? null : candidate!.id,
      hasStrohmann: false,
      isHq: false,
    }
    const npcs = useKi
      ? s.npcs
      : s.npcs.map((n) =>
          n.id === candidate!.id
            ? {
                ...n,
                role: 'vorstand' as NpcRole,
                assignedCscId: club.id,
                vorstandKandidat: false,
              }
            : n,
        )
    const cscs = [...s.cscs, club]
    const leadNote = useKi
      ? 'Leitung: KI-Agent (ohne Vorstandskandidat).'
      : `Vorstand: ${candidate!.name} (Vorstandskandidat).`
    set({
      vereinKasse: s.vereinKasse - kasseCost,
      strukturPunkte: s.strukturPunkte - spCost,
      verdacht: useKi
        ? clamp(s.verdacht + RATES.branchFoundKiVerdacht, 0, 100)
        : s.verdacht,
      cscs,
      npcs,
      mitglieder: syncMitgliederFromClubs(cscs),
      activeCscId: club.id,
      log: pushLog(
        s,
        `${LOG_TEMPLATES.branch(club.name)} ${leadNote} −${formatEuro(kasseCost)} · −${spCost} SP${
          useKi ? ` · StA +${RATES.branchFoundKiVerdacht}` : ''
        }.`,
        useKi ? 'shady' : 'money',
      ),
      uiToast: makeToast(
        useKi ? `KI-CSC: ${club.name}` : `Neuer CSC: ${club.name}`,
        useKi ? 'shady' : 'info',
      ),
    })
  },

  hireStrohmann: (cscId) => {
    const s = get()
    const club = s.cscs.find((c) => c.id === cscId)
    if (!club || club.hasStrohmann) return
    if (club.manager === 'player') return
    if (s.privatVermoegen < RATES.strohmannCost && s.vereinKasse < RATES.strohmannCost) return
    let privat = s.privatVermoegen
    let kasse = s.vereinKasse
    if (privat >= RATES.strohmannCost) privat -= RATES.strohmannCost
    else kasse -= RATES.strohmannCost
    set({
      privatVermoegen: privat,
      vereinKasse: kasse,
      cscs: s.cscs.map((c) => (c.id === cscId ? { ...c, hasStrohmann: true } : c)),
      log: pushLog(s, LOG_TEMPLATES.strohmann(club.name), 'shady'),
      uiToast: makeToast(`Strohmann: ${club.name}`, 'shady'),
    })
  },

  hireAllStrohmaenner: () => {
    const s = get()
    if (!hasShady(s, 'strohmann_skill') && !hasShady(s, 'kontovollmacht')) {
      set({
        uiToast: makeToast('Strohmann-Netz (Skill) fehlt.', 'warn'),
      })
      return
    }
    const cost = RATES.strohmannCost
    let privat = s.privatVermoegen
    let kasse = s.vereinKasse
    let bought = 0
    const cscs = s.cscs.map((c) => {
      if (c.hasStrohmann || c.manager === 'player') return c
      if (privat < cost && kasse < cost) return c
      if (privat >= cost) privat -= cost
      else kasse -= cost
      bought += 1
      return { ...c, hasStrohmann: true }
    })
    if (bought === 0) {
      set({
        uiToast: makeToast(
          privat < cost && kasse < cost
            ? `Zu wenig Geld (${formatEuro(cost)} / Strohmann).`
            : 'Alle berechtigten CSCs haben schon einen Strohmann.',
          'warn',
        ),
      })
      return
    }
    set({
      privatVermoegen: privat,
      vereinKasse: kasse,
      cscs,
      log: pushLog(
        s,
        `${bought} Strohmänner eingesetzt (−${formatEuro(bought * cost)}).`,
        'shady',
      ),
      uiToast: makeToast(`${bought}× Strohmann gekauft`, 'shady'),
    })
  },

  setCscManager: (cscId, manager, npcId) => {
    const s = get()
    if (manager === 'ki' && !hasShady(s, 'lead_ki_core')) return
    const club = s.cscs.find((c) => c.id === cscId)
    if (!club) return

    let npcs = s.npcs.map((n) => ({ ...n }))
    let cscs = s.cscs.map((c) => ({ ...c }))
    // detach previous NPC vorstand (bleibt dem CSC als Idle zugeordnet)
    if (club.managerNpcId) {
      npcs = npcs.map((n) =>
        n.id === club.managerNpcId
          ? { ...n, role: 'idle' as NpcRole, assignedCscId: cscId }
          : n,
      )
    }

    // Selbst wieder übernehmen (auch Starter-CSC nach Vorstand-Einsetzung)
    if (manager === 'player') {
      set({
        npcs,
        cscs: cscs.map((c) =>
          c.id === cscId ? { ...c, manager: 'player', managerNpcId: null } : c,
        ),
        log: pushLog(s, `${club.name}: Du übernimmst die Leitung wieder.`, 'info'),
        uiToast: makeToast(`${club.name}: wieder unter deiner Leitung`, 'info'),
      })
      return
    }

    if (manager === 'loyal') {
      const candidate = npcId
        ? npcs.find((n) => n.id === npcId)
        : npcs
            .filter(
              (n) =>
                n.role !== 'vorstand' &&
                isVorstandSuitable(n) &&
                (n.assignedCscId === cscId || !n.assignedCscId),
            )
            .sort((a, b) => npcFitness(b, 'vorstand') - npcFitness(a, 'vorstand'))[0]

      if (!candidate || !isVorstandSuitable(candidate)) {
        set({
          uiToast: makeToast(
            'Kein geeigneter Vorstand (Linientreue/Kandidat) für diesen CSC.',
            'warn',
          ),
        })
        return
      }
      if (candidate.role === 'vorstand' && candidate.assignedCscId && candidate.assignedCscId !== cscId) {
        cscs = cscs.map((c) =>
          c.id === candidate.assignedCscId
            ? { ...c, manager: 'none' as CscManager, managerNpcId: null }
            : c,
        )
      }

      let cost: number = RATES.cscLoyalCost
      if (hasShady(s, 'lead_loyal_train')) cost *= 0.8
      if (hasShady(s, 'lead_playbook')) cost *= 0.75
      // Starter-CSC: erste Einsetzung günstiger
      if (club.manager === 'player') cost = Math.floor(cost * 0.5)
      const canPay = s.privatVermoegen >= cost || s.vereinKasse + 8_000 >= cost
      if (!canPay) {
        set({
          uiToast: makeToast(`Vorstand kostet ${formatEuro(cost)} (Kasse/Privat).`, 'warn'),
        })
        return
      }
      let privat = s.privatVermoegen
      let kasse = s.vereinKasse
      if (privat >= cost) privat -= cost
      else kasse -= cost

      npcs = npcs.map((n) =>
        n.id === candidate.id
          ? { ...n, role: 'vorstand' as NpcRole, assignedCscId: cscId }
          : n,
      )

      set({
        privatVermoegen: privat,
        vereinKasse: kasse,
        npcs,
        cscs: cscs.map((c) =>
          c.id === cscId
            ? { ...c, manager: 'loyal', managerNpcId: candidate.id }
            : c,
        ),
        activeCscId: cscId,
        log: pushLog(s, LOG_TEMPLATES.cscLoyal(club.name, candidate.name), 'shady'),
        uiToast: makeToast(
          `${candidate.name} ist Vorstand von ${club.name} (managt Personal).`,
          'shady',
        ),
      })
      return
    }

    if (manager === 'ki') {
      const cost = RATES.cscKiCost
      if (s.privatVermoegen < cost && s.vereinKasse < cost) return
      let privat = s.privatVermoegen
      let kasse = s.vereinKasse
      if (privat >= cost) privat -= cost
      else kasse -= cost
      set({
        privatVermoegen: privat,
        vereinKasse: kasse,
        npcs,
        cscs: cscs.map((c) =>
          c.id === cscId ? { ...c, manager: 'ki', managerNpcId: null } : c,
        ),
        log: pushLog(s, LOG_TEMPLATES.cscKi(club.name), 'shady'),
      })
      return
    }

    // none → Starter-CSC fällt auf deine Leitung zurück
    const fallback: CscManager = club.id === 'csc-starter' ? 'player' : 'none'
    set({
      npcs,
      cscs: cscs.map((c) =>
        c.id === cscId ? { ...c, manager: fallback, managerNpcId: null } : c,
      ),
      log: pushLog(
        s,
        fallback === 'player'
          ? `${club.name}: Vorstand abgelöst – du leitest wieder.`
          : `${club.name}: Manager entfernt.`,
        'info',
      ),
    })
  },

  doPrPress: () => {
    const s = get()
    const now = Date.now()
    const cdLeft = Math.max(0, (s.cooldowns.pr ?? 0) - now)
    if (cdLeft > 0) {
      set({
        uiToast: makeToast(
          `Presse-Team noch ${(cdLeft / 1000).toFixed(1)}s beschäftigt.`,
          'warn',
        ),
      })
      return
    }
    const hotline = hasShady(s, 'pr_hotline')
    const cost = Math.floor(PR_RATES.cost * (hotline ? 0.7 : 1))
    const cut = Math.round(PR_RATES.verdachtReduction * (hotline ? 1.25 : 1))
    const trust = PR_RATES.trustGain + (hotline ? 1 : 0)
    const baroGain = Math.round(PR_RATES.barometerPerPress * (hotline ? 1.15 : 1))
    if (s.vereinKasse < cost && s.privatVermoegen < cost) {
      set({
        uiToast: makeToast(
          `Pressemitteilung kostet ${formatEuro(cost)} (Kasse oder Privat).`,
          'warn',
        ),
      })
      return
    }
    let kasse = s.vereinKasse
    let privat = s.privatVermoegen
    const paidFrom = kasse >= cost ? 'kasse' : 'privat'
    if (paidFrom === 'kasse') kasse -= cost
    else privat -= cost
    const nextBaro = clamp(s.prBarometer + baroGain, 0, PR_RATES.barometerMax)
    const shieldOn = nextBaro >= PR_RATES.shieldAt
    set({
      vereinKasse: kasse,
      privatVermoegen: privat,
      verdacht: clamp(s.verdacht - cut, 0, 100),
      vertrauen: clamp(s.vertrauen + trust, 0, 100),
      prBarometer: nextBaro,
      cooldowns: { ...s.cooldowns, pr: now + PR_RATES.cooldownMs },
      log: pushLog(
        s,
        `PR (−${formatEuro(cost)} ${paidFrom === 'kasse' ? 'Kasse' : 'Privat'}): Verdacht −${cut}, Vertrauen +${trust}, Barometer ${nextBaro.toFixed(0)}${shieldOn ? ' · Schild an' : ''}.`,
        'info',
      ),
      uiToast: makeToast(
        shieldOn
          ? `PR: Verdacht −${cut}, Schild aktiv (${nextBaro.toFixed(0)})`
          : `PR: Verdacht −${cut}, Barometer ${nextBaro.toFixed(0)}/${PR_RATES.shieldAt}`,
        'info',
      ),
    })
  },

  runVereinsabend: () => {
    const s = get()
    const def = MILESTONE_ACTIONS.vereinsabend
    if (!s.claimedMilestones.includes(def.milestoneId)) {
      set({ uiToast: makeToast('Erst Meilenstein „Vereinsabend“ freischalten.', 'warn') })
      return
    }
    const now = Date.now()
    if ((s.cooldowns.vereinsabend ?? 0) > now) {
      set({
        uiToast: makeToast(
          `Vereinsabend noch ${(((s.cooldowns.vereinsabend ?? 0) - now) / 1000).toFixed(0)}s Buffet-Pause.`,
          'warn',
        ),
      })
      return
    }
    if (s.vereinKasse < def.costKasse) {
      set({
        uiToast: makeToast(`Buffet kostet ${formatEuro(def.costKasse)} Vereinskasse.`, 'warn'),
      })
      return
    }
    const add = 1 + Math.floor(Math.random() * 3)
    const open = s.cscs.filter((c) => clubCanOperate(c) && c.members < MAX_MEMBERS_PER_CSC)
    const club = open.length
      ? open[Math.floor(Math.random() * open.length)]
      : pickRandomOperableClub(s.cscs)
    let cscs = s.cscs
    if (club) {
      cscs = s.cscs.map((c) =>
        c.id === club.id ? { ...c, members: clampCscMembers(c.members + add) } : c,
      )
    }
    const mitglieder = syncMitgliederFromClubs(cscs)
    set({
      vereinKasse: s.vereinKasse - def.costKasse,
      vertrauen: clamp(s.vertrauen + 3.5, 0, 100),
      verdacht: clamp(s.verdacht + (Math.random() < 0.18 ? 1.2 : 0), 0, 100),
      cscs,
      mitglieder,
      peakMitglieder: Math.max(s.peakMitglieder ?? 0, mitglieder),
      strukturPunkte: s.strukturPunkte + 1,
      cooldowns: { ...s.cooldowns, vereinsabend: now + def.cooldownMs },
      log: pushLog(
        s,
        `Vereinsabend (−${formatEuro(def.costKasse)}): Vertrauen +3,5 · +1 SP${club ? `, +${add} bei ${club.name}` : ''}.`,
        'info',
      ),
      uiToast: makeToast(
        club ? `Vereinsabend · +${add} ${club.name} · +1 SP` : 'Vereinsabend · +1 SP',
        'info',
      ),
    })
  },

  runMitgliederversammlung: () => {
    const s = get()
    const def = MILESTONE_ACTIONS.mitgliederversammlung
    if (!s.claimedMilestones.includes(def.milestoneId)) {
      set({ uiToast: makeToast('Erst Meilenstein „Mitgliederversammlung“.', 'warn') })
      return
    }
    const now = Date.now()
    if ((s.cooldowns.mv ?? 0) > now) {
      set({
        uiToast: makeToast(
          `MV noch ${(((s.cooldowns.mv ?? 0) - now) / 1000).toFixed(0)}s in der Pause.`,
          'warn',
        ),
      })
      return
    }
    if (s.vereinKasse < def.costKasse) {
      set({
        uiToast: makeToast(`MV kostet ${formatEuro(def.costKasse)} (Raum + Beamer).`, 'warn'),
      })
      return
    }
    const roll = Math.random()
    let vertrauen = s.vertrauen
    let verdacht = s.verdacht
    let privat = s.privatVermoegen
    let totalPrivatEver = s.totalPrivatEver
    let note = ''
    let tone: 'info' | 'shady' | 'warn' = 'info'
    if (roll < 0.4) {
      const add = 2 + Math.floor(Math.random() * 4)
      vertrauen = clamp(vertrauen + 5, 0, 100)
      const open = s.cscs.filter((c) => clubCanOperate(c) && c.members < MAX_MEMBERS_PER_CSC)
      const club = open.length
        ? open[Math.floor(Math.random() * open.length)]
        : pickRandomOperableClub(s.cscs)
      let cscs = s.cscs
      if (club) {
        cscs = s.cscs.map((c) =>
          c.id === club.id ? { ...c, members: clampCscMembers(c.members + add) } : c,
        )
      }
      const mitglieder = syncMitgliederFromClubs(cscs)
      set({
        vereinKasse: s.vereinKasse - def.costKasse,
        vertrauen,
        cscs,
        mitglieder,
        peakMitglieder: Math.max(s.peakMitglieder ?? 0, mitglieder),
        cooldowns: { ...s.cooldowns, mv: now + def.cooldownMs },
        log: pushLog(
          s,
          `MV: Applaus. Vertrauen +5${club ? `, +${add} ${club.name}` : ''}.`,
          'info',
        ),
        uiToast: makeToast('MV · Applaus & Zulauf', 'info'),
      })
      return
    }
    if (roll < 0.7) {
      const skim = 400 + Math.floor(Math.random() * 900)
      privat += skim
      totalPrivatEver += skim
      verdacht = clamp(verdacht + 2.5, 0, 100)
      note = `Stille Abschöpfung +${formatEuro(skim)} Privat, Verdacht +2,5`
      tone = 'shady'
    } else {
      vertrauen = clamp(vertrauen - 6, 0, 100)
      verdacht = clamp(verdacht + 4, 0, 100)
      note = 'Skandal-Livestream: Vertrauen −6, Verdacht +4'
      tone = 'warn'
    }
    set({
      vereinKasse: s.vereinKasse - def.costKasse,
      vertrauen,
      verdacht,
      privatVermoegen: privat,
      totalPrivatEver,
      cooldowns: { ...s.cooldowns, mv: now + def.cooldownMs },
      log: pushLog(s, `MV (−${formatEuro(def.costKasse)}): ${note}`, tone),
      uiToast: makeToast(`MV · ${note}`, tone),
    })
  },

  runBehoerdentermin: () => {
    const s = get()
    const def = MILESTONE_ACTIONS.behoerdentermin
    if (!s.claimedMilestones.includes(def.milestoneId)) {
      set({ uiToast: makeToast('Erst Meilenstein „Behördengang“.', 'warn') })
      return
    }
    const now = Date.now()
    if ((s.cooldowns.behoerde ?? 0) > now) {
      set({
        uiToast: makeToast(
          `Behörde noch ${(((s.cooldowns.behoerde ?? 0) - now) / 1000).toFixed(0)}s Wartenummer.`,
          'warn',
        ),
      })
      return
    }
    if (s.privatVermoegen < def.costPrivat) {
      set({
        uiToast: makeToast(
          `Anwalts-Espresso kostet ${formatEuro(def.costPrivat)} Privat.`,
          'warn',
        ),
      })
      return
    }
    set({
      privatVermoegen: s.privatVermoegen - def.costPrivat,
      verdacht: clamp(s.verdacht - def.verdachtCut, 0, 100),
      vertrauen: clamp(s.vertrauen + 1.5, 0, 100),
      cooldowns: { ...s.cooldowns, behoerde: now + def.cooldownMs },
      log: pushLog(
        s,
        `Behördengang (−${formatEuro(def.costPrivat)} Privat): Verdacht −${def.verdachtCut}.`,
        'info',
      ),
      uiToast: makeToast(`Behördengang · Verdacht −${def.verdachtCut}`, 'info'),
    })
  },

  runNetzwerktreffen: () => {
    const s = get()
    const def = MILESTONE_ACTIONS.netzwerktreffen
    if (!s.claimedMilestones.includes(def.milestoneId)) {
      set({ uiToast: makeToast('Erst Meilenstein „Netzwerktreffen“.', 'warn') })
      return
    }
    if (s.cscs.length < def.minCscs) {
      set({
        uiToast: makeToast(`Netzwerktreffen braucht mind. ${def.minCscs} CSCs.`, 'warn'),
      })
      return
    }
    const now = Date.now()
    if ((s.cooldowns.netzwerk ?? 0) > now) {
      set({
        uiToast: makeToast(
          `Netzwerk noch ${(((s.cooldowns.netzwerk ?? 0) - now) / 1000).toFixed(0)}s Namensschilder sortieren.`,
          'warn',
        ),
      })
      return
    }
    if (s.vereinKasse < def.costKasse) {
      set({
        uiToast: makeToast(`Messe kostet ${formatEuro(def.costKasse)} Vereinskasse.`, 'warn'),
      })
      return
    }
    const per = 1 + Math.floor(Math.random() * 2)
    const cscs = s.cscs.map((c) =>
      clubCanOperate(c) ? { ...c, members: clampCscMembers(c.members + per) } : c,
    )
    const mitglieder = syncMitgliederFromClubs(cscs)
    const privatCut = hasShady(s, 'csc_franchise') ? 180 + s.cscs.length * 40 : 0
    set({
      vereinKasse: s.vereinKasse - def.costKasse,
      privatVermoegen: s.privatVermoegen + privatCut,
      totalPrivatEver: s.totalPrivatEver + privatCut,
      cscs,
      mitglieder,
      peakMitglieder: Math.max(s.peakMitglieder ?? 0, mitglieder),
      vertrauen: clamp(s.vertrauen + 2, 0, 100),
      cooldowns: { ...s.cooldowns, netzwerk: now + def.cooldownMs },
      log: pushLog(
        s,
        `Netzwerktreffen (−${formatEuro(def.costKasse)}): +${per} Mitgl./CSC${privatCut ? `, +${formatEuro(privatCut)} Privat (Franchise)` : ''}.`,
        privatCut ? 'shady' : 'info',
      ),
      uiToast: makeToast(`Netzwerk · +${per}/CSC`, privatCut ? 'shady' : 'info'),
    })
  },

  streetSell: (grams) => {
    const s = get()
    const now = Date.now()
    if ((s.cooldowns.street ?? 0) > now) return
    if (s.verdacht >= RATES.verdachtRaidAt) {
      set({ uiToast: makeToast('Bei Verdacht 100 keine Schwarzmarkt-Deals – erst runter.', 'warn') })
      return
    }
    const stock = s.cannabisVorrat + s.trimmedBuffer
    const g = Math.floor(
      Math.min(STREET_SALE.maxGrams, Math.max(0, grams), stock),
    )
    if (g < STREET_SALE.minGrams) {
      set({
        uiToast: makeToast(`Mindestens ${STREET_SALE.minGrams} g nötig.`, 'warn'),
      })
      return
    }
    const net = hasShady(s, STREET_SALE.skillId)
    const euro =
      g * STREET_SALE.euroPerGram * (net ? STREET_SALE.skillEuroMult : 1)
    const verdachtHit =
      (g / 100) *
      STREET_SALE.verdachtPer100g *
      (net ? STREET_SALE.skillVerdachtMult : 1)
    const trustHit = (g / 100) * STREET_SALE.trustPer100g
    let raw = s.cannabisVorrat
    let trim = s.trimmedBuffer
    let left = g
    const fromTrim = Math.min(trim, left)
    trim -= fromTrim
    left -= fromTrim
    raw -= left
    set({
      cannabisVorrat: Math.max(0, raw),
      trimmedBuffer: Math.max(0, trim),
      privatVermoegen: s.privatVermoegen + euro,
      totalPrivatEver: s.totalPrivatEver + euro,
      verdacht: clamp(s.verdacht + verdachtHit, 0, 100),
      vertrauen: clamp(s.vertrauen - trustHit, 0, 100),
      cooldowns: { ...s.cooldowns, street: now + STREET_SALE.cooldownMs },
      uiToast: makeToast(
        `Schwarzmarkt: ${g.toFixed(0)} g → +${euro.toFixed(0)} € privat · StA +${verdachtHit.toFixed(1)}`,
        'shady',
      ),
      log: pushLog(
        s,
        `Schwarzmarkt-Deal: ${g.toFixed(0)} g illegal verkauft → +${euro.toFixed(0)} € privat, Verdacht +${verdachtHit.toFixed(1)}.`,
        'shady',
      ),
    })
  },

  donationScam: (amount) => {
    const s = get()
    const now = Date.now()
    if ((s.cooldowns.donation ?? 0) > now) return
    const take = Math.floor(
      Math.min(DONATION_SCAM.maxTake, Math.max(DONATION_SCAM.minTake, amount), s.vereinKasse),
    )
    if (take < DONATION_SCAM.minTake) {
      set({ uiToast: makeToast('Zu wenig in der Vereinskasse.', 'warn') })
      return
    }
    const privatGain = take * DONATION_SCAM.privatRatio
    set({
      vereinKasse: s.vereinKasse - take,
      privatVermoegen: s.privatVermoegen + privatGain,
      totalPrivatEver: s.totalPrivatEver + privatGain,
      verdacht: clamp(s.verdacht + DONATION_SCAM.verdachtFlat, 0, 100),
      vertrauen: clamp(s.vertrauen - DONATION_SCAM.trustHit, 0, 100),
      cooldowns: { ...s.cooldowns, donation: now + DONATION_SCAM.cooldownMs },
      uiToast: makeToast(
        `Spendenquittung: −${take.toFixed(0)} € Kasse → +${privatGain.toFixed(0)} € privat`,
        'shady',
      ),
      log: pushLog(
        s,
        `Gefälschte Spendenquittungen: ${take.toFixed(0)} € aus der Kasse, ${privatGain.toFixed(0)} € privat.`,
        'shady',
      ),
    })
  },

  paySilence: () => {
    const s = get()
    const now = Date.now()
    if ((s.cooldowns.silence ?? 0) > now) return
    if (s.privatVermoegen < SILENCE_MONEY.costPrivat) {
      set({ uiToast: makeToast('Nicht genug Privatvermögen für Schweigegeld.', 'warn') })
      return
    }
    set({
      privatVermoegen: s.privatVermoegen - SILENCE_MONEY.costPrivat,
      verdacht: clamp(s.verdacht - SILENCE_MONEY.verdachtReduce, 0, 100),
      cooldowns: { ...s.cooldowns, silence: now + SILENCE_MONEY.cooldownMs },
      uiToast: makeToast(
        `Schweigegeld: −${SILENCE_MONEY.costPrivat} € · Verdacht −${SILENCE_MONEY.verdachtReduce}`,
        'info',
      ),
      log: pushLog(
        s,
        `Informanten-Schweigegeld gezahlt: Verdacht −${SILENCE_MONEY.verdachtReduce}.`,
        'info',
      ),
    })
  },

  burnStock: (grams) => {
    const s = get()
    const now = Date.now()
    if ((s.cooldowns.burn ?? 0) > now) return
    const stock = s.cannabisVorrat + s.trimmedBuffer
    const g = Math.floor(Math.min(BURN_STOCK.maxGrams, Math.max(0, grams), stock))
    if (g < BURN_STOCK.minGrams) {
      set({ uiToast: makeToast(`Mindestens ${BURN_STOCK.minGrams} g zum Vernichten.`, 'warn') })
      return
    }
    let raw = s.cannabisVorrat
    let trim = s.trimmedBuffer
    let left = g
    const fromTrim = Math.min(trim, left)
    trim -= fromTrim
    left -= fromTrim
    raw -= left
    const cut = (g / 100) * BURN_STOCK.verdachtReducePer100g
    set({
      cannabisVorrat: Math.max(0, raw),
      trimmedBuffer: Math.max(0, trim),
      verdacht: clamp(s.verdacht - cut, 0, 100),
      vertrauen: clamp(s.vertrauen - BURN_STOCK.trustHitFlat, 0, 100),
      cooldowns: { ...s.cooldowns, burn: now + BURN_STOCK.cooldownMs },
      uiToast: makeToast(
        `Vernichtet: ${g.toFixed(0)} g · Verdacht −${cut.toFixed(1)}`,
        'warn',
      ),
      log: pushLog(
        s,
        `Überproduktion vernichtet (${g.toFixed(0)} g): Verdacht −${cut.toFixed(1)}, Vertrauen −${BURN_STOCK.trustHitFlat}.`,
        'warn',
      ),
    })
  },

  fakeAudit: () => {
    const s = get()
    const now = Date.now()
    if ((s.cooldowns.audit ?? 0) > now) return
    const auditCost = Math.floor(
      FAKE_AUDIT.costKasse * (hasShady(s, 'pruef_vermeid') ? 0.6 : 1),
    )
    if (s.vereinKasse < auditCost) {
      set({ uiToast: makeToast('Kasse reicht nicht für Schein-Audit.', 'warn') })
      return
    }
    set({
      vereinKasse: s.vereinKasse - auditCost,
      verdacht: clamp(s.verdacht - FAKE_AUDIT.verdachtReduce, 0, 100),
      strukturPunkte: s.strukturPunkte + FAKE_AUDIT.strukturGain,
      cooldowns: { ...s.cooldowns, audit: now + FAKE_AUDIT.cooldownMs },
      uiToast: makeToast(
        `Schein-Audit: Verdacht −${FAKE_AUDIT.verdachtReduce} · +${FAKE_AUDIT.strukturGain} SP`,
        'info',
      ),
      log: pushLog(
        s,
        `Gekauftes Schein-Audit (−${auditCost} €): Verdacht runter, +${FAKE_AUDIT.strukturGain} Struktur.`,
        'info',
      ),
    })
  },

  shredAkten: () => {
    const s = get()
    const now = Date.now()
    if ((s.cooldowns.shred ?? 0) > now) return
    if (s.vereinKasse < RATES.shredCostKasse) {
      set({ uiToast: makeToast('Kasse reicht nicht zum Schreddern.', 'warn') })
      return
    }
    set({
      vereinKasse: s.vereinKasse - RATES.shredCostKasse,
      verdacht: clamp(s.verdacht - RATES.shredVerdachtReduce, 0, 100),
      cooldowns: { ...s.cooldowns, shred: now + RATES.shredCooldownMs },
      uiToast: makeToast(
        `Akten schreddern (−${RATES.shredCostKasse} €): Verdacht −${RATES.shredVerdachtReduce}`,
        'info',
      ),
      log: pushLog(
        s,
        `Akten geschreddert: Verdacht −${RATES.shredVerdachtReduce}.`,
        'info',
      ),
    })
  },

  activateBlackbox: () => {
    const s = get()
    if (!hasShady(s, BLACKBOX_RATES.upgradeId)) return
    if (s.blackboxMonthsLeft > 0) return
    const cost = BLACKBOX_RATES.reactivationCost
    if (s.privatVermoegen < cost && s.vereinKasse < cost) return
    let privat = s.privatVermoegen
    let kasse = s.vereinKasse
    if (privat >= cost) privat -= cost
    else kasse -= cost
    set({
      privatVermoegen: privat,
      vereinKasse: kasse,
      blackboxMonthsLeft: BLACKBOX_RATES.monthsActive,
      log: pushLog(
        s,
        `Blackbox aktiv: +${(BLACKBOX_RATES.siphonBonus * 100).toFixed(0)} % Siphon für ${BLACKBOX_RATES.monthsActive} Monate – Krisen-Timer kürzer.`,
        'shady',
      ),
    })
  },

  fightRival: (rivalId) => {
    const s = get()
    const rival = s.rivals.find((r) => r.id === rivalId)
    if (!rival) return
    if (s.vereinKasse < RIVAL_RATES.fightCost && s.privatVermoegen < RIVAL_RATES.fightCost) return
    let kasse = s.vereinKasse
    let privat = s.privatVermoegen
    if (kasse >= RIVAL_RATES.fightCost) kasse -= RIVAL_RATES.fightCost
    else privat -= RIVAL_RATES.fightCost
    const recovered =
      RIVAL_RATES.fightRecoverMin +
      Math.floor(Math.random() * (RIVAL_RATES.fightRecoverMax - RIVAL_RATES.fightRecoverMin + 1))
    let left = recovered
    const cscs = s.cscs.map((c) => {
      if (left <= 0 || !clubCanOperate(c)) return c
      const room = MAX_MEMBERS_PER_CSC - c.members
      if (room <= 0) return c
      const add = Math.min(room, left)
      left -= add
      return { ...c, members: clampCscMembers(c.members + add) }
    })
    set({
      vereinKasse: kasse,
      privatVermoegen: privat,
      cscs,
      mitglieder: syncMitgliederFromClubs(cscs),
      rivals: s.rivals.filter((r) => r.id !== rivalId),
      log: pushLog(s, `Abwerbung gegen ${rival.name}: +${recovered - left} Mitglieder zurück.`, 'money'),
    })
  },

  dismissTutorialTip: (id) => {
    const s = get()
    if (s.tutorialDismissed.includes(id)) return
    set({ tutorialDismissed: [...s.tutorialDismissed, id] })
  },

  dismissNpc: (npcId) => {
    const s = get()
    const npc = s.npcs.find((n) => n.id === npcId)
    if (!npc) return

    let cscs = s.cscs
    if (npc.role === 'vorstand' && npc.assignedCscId) {
      cscs = s.cscs.map((c) =>
        c.id === npc.assignedCscId
          ? { ...c, manager: 'none' as CscManager, managerNpcId: null }
          : c,
      )
    }

    const trustHit = RATES.scoutDismissTrustHit
    const verdachtHit = RATES.scoutDismissVerdachtHit
    const flavor = randomDismissFlavor(npc.name)
    set({
      cscs,
      npcs: s.npcs.filter((n) => n.id !== npcId),
      vertrauen: clamp(s.vertrauen - trustHit, 0, 100),
      verdacht: clamp(s.verdacht + verdachtHit, 0, 100),
      // Story nur als Toast (wegklickbar), kein Log-Spam
      ...withToast(
        s,
        `${flavor} · StA +${verdachtHit}, Vertr. −${trustHit}`,
        'warn',
      ),
    })
  },

  assignNpc: (npcId, role, cscId) => {
    const s = get()
    const npc = s.npcs.find((n) => n.id === npcId)
    if (!npc) return
    if (role === 'vorstand') return // Vorstand nur über CSC-Zuweisung

    let cscs = s.cscs
    if (npc.role === 'vorstand' && npc.assignedCscId) {
      cscs = s.cscs.map((c) =>
        c.id === npc.assignedCscId ? { ...c, manager: 'none', managerNpcId: null } : c,
      )
    }

    const targetClub =
      (cscId ? s.cscs.find((c) => c.id === cscId) : null) ??
      getActiveClub(s.cscs, s.activeCscId)
    // Idle behält Home-CSC (kein globales Roster)
    let assignedCscId: string | null =
      role === 'idle'
        ? (npc.assignedCscId ?? targetClub?.id ?? s.activeCscId)
        : clubCanOperate(targetClub)
          ? (targetClub?.id ?? null)
          : s.activeCscId

    if (role !== 'idle') {
      const def = NPC_ROLES.find((r) => r.id === role)
      if (!def) return
      if (assignedCscId) {
        const used = roleUsedOnCsc(s.npcs, role, assignedCscId)
        const already =
          npc.role === role && npc.assignedCscId === assignedCscId ? 1 : 0
        if (used - already >= def.maxSlots) {
          set({
            uiToast: makeToast(
              `${def.label} bei ${targetClub?.name ?? 'Club'} voll (max. ${def.maxSlots}).`,
              'warn',
            ),
          })
          return
        }
      }
    }

    if (role !== 'idle' && assignedCscId) {
      const sameSpot =
        npc.role === role && npc.assignedCscId === assignedCscId
      const alreadyOnCsc = npc.assignedCscId === assignedCscId
      // Schon im Roster dieses CSC (z.B. Idle) → kein Extra-Slot nötig
      if (
        !sameSpot &&
        !alreadyOnCsc &&
        freeStaffSlotsOnCsc(cscs, s.npcs, assignedCscId, s.shadyOwned) <= 0
      ) {
        set({
          uiToast: makeToast(
            `Keine freien Slots bei ${targetClub?.name ?? 'CSC'}. Wegschicken oder CSC wachsen lassen.`,
            'warn',
          ),
        })
        return
      }
    }

    set({
      cscs,
      npcs: s.npcs.map((n) =>
        n.id === npcId ? { ...n, role, assignedCscId } : n,
      ),
      log: pushLog(
        s,
        LOG_TEMPLATES.assignNpc(
          npc.name,
          role === 'idle' ? 'ohne Stelle' : (NPC_ROLES.find((r) => r.id === role)?.label ?? role),
        ),
        'info',
      ),
    })
  },

  bulkAssignIdle: (role) => {
    const s = get()
    if (role === 'idle' || role === 'vorstand') return
    const club = getActiveClub(s.cscs, s.activeCscId)
    if (!club || !clubCanOperate(club)) {
      set({ uiToast: makeToast('Aktiver CSC ohne Leitung – zuerst Fokus setzen.', 'warn') })
      return
    }
    const def = NPC_ROLES.find((r) => r.id === role)
    if (!def) return
    let roleUsed = roleUsedOnCsc(s.npcs, role, club.id)
    // Vorstandskandidaten nicht per Bulk verheizen – die braucht Expansion
    const idle = s.npcs
      .filter(
        (n) =>
          n.role === 'idle' &&
          !isVorstandKandidat(n) &&
          n.assignedCscId === club.id,
      )
      .sort(
        (a, b) =>
          npcFitness(b, role) - npcFitness(a, role),
      )
    if (idle.length === 0) {
      set({
        uiToast: makeToast(
          `Keine Idle-NPCs bei ${club.name} (ohne Kandidat). Anderen CSC fokussieren oder scouten.`,
          'warn',
        ),
      })
      return
    }
    if (roleUsed >= def.maxSlots) {
      set({
        uiToast: makeToast(
          `${def.label} bei ${club.name} schon voll (max. ${def.maxSlots}). Andere Rolle oder anderen Club.`,
          'warn',
        ),
      })
      return
    }
    let npcs = s.npcs
    let placed = 0
    for (const cand of idle) {
      if (roleUsed >= def.maxSlots) break
      npcs = npcs.map((n) =>
        n.id === cand.id ? { ...n, role, assignedCscId: club.id } : n,
      )
      roleUsed += 1
      placed += 1
    }
    if (placed === 0) {
      set({ uiToast: makeToast('Keine Idle-NPCs zum Zuweisen.', 'warn') })
      return
    }
    set({
      npcs,
      uiToast: makeToast(
        `${placed}× → ${def.label} bei ${club.name} (${roleUsed}/${def.maxSlots})`,
        'info',
      ),
      log: pushLog(s, `Bulk: ${placed} Idle → ${def.label} (${club.name}).`, 'info'),
    })
  },

  unassignNpc: (npcId) => {
    get().assignNpc(npcId, 'idle')
  },

  clearToast: () =>
    set((st) => {
      const [next, ...rest] = st.toastQueue
      return { uiToast: next ?? null, toastQueue: rest }
    }),

  setSettings: (patch) => {
    const s = get()
    const next = {
      reducedMotion: patch.reducedMotion ?? s.settings.reducedMotion,
      tickSpeed: Math.min(2, Math.max(0.75, patch.tickSpeed ?? s.settings.tickSpeed)),
      soundEnabled: patch.soundEnabled ?? s.settings.soundEnabled,
    }
    set({ settings: next })
    persist({ ...s, settings: next })
  },

  openShare: () => set({ shareOpen: true }),
  closeShare: () => set({ shareOpen: false }),

  resolveCrisis: (choiceId) => {
    const s = get()
    if (!s.activeCrisis) return
    const def = CRISES.find((c) => c.id === s.activeCrisis!.id)
    if (!def) return
    const choice = def.choices.find((c) => c.id === choiceId)
    if (!choice) return

    let next: Partial<GameState> = { activeCrisis: null }
    let kasse = s.vereinKasse
    let privat = s.privatVermoegen
    let vertrauen = s.vertrauen
    let verdacht = s.verdacht
    let vorrat = s.cannabisVorrat

    switch (choice.effect) {
      case 'trust+':
        vertrauen = clamp(vertrauen + choice.value, 0, 100)
        break
      case 'trust-':
        vertrauen = clamp(vertrauen - choice.value, 0, 100)
        break
      case 'verdacht-':
        verdacht = clamp(verdacht - choice.value, 0, 100)
        break
      case 'verdacht+':
        verdacht = clamp(verdacht + choice.value, 0, 100)
        break
      case 'kasse-':
        kasse -= choice.value
        if (choiceId === 'anwalt') verdacht = clamp(verdacht - 10, 0, 100)
        if (choiceId === 'recall') vertrauen = clamp(vertrauen + 5, 0, 100)
        if (choiceId === 'zahlen') vertrauen = clamp(vertrauen + 3, 0, 100)
        if (choiceId === 'rabatt') vertrauen = clamp(vertrauen + 8, 0, 100)
        break
      case 'kasse+':
        kasse += choice.value
        break
      case 'privat-':
        privat = Math.max(0, privat - choice.value)
        if (choiceId === 'anzeige') verdacht = clamp(verdacht - 6, 0, 100)
        // „Aufräumen“: Label verspricht StA+
        if (choiceId === 'schreddern') verdacht = clamp(verdacht + 15, 0, 100)
        break
      case 'privat+':
        privat += choice.value
        break
      case 'vorrat+':
        vorrat += choice.value
        break
      case 'noop':
      case 'ignore':
      default:
        break
    }

    next = {
      ...next,
      vereinKasse: kasse,
      privatVermoegen: privat,
      cannabisVorrat: vorrat,
      vertrauen,
      verdacht,
    }
    // Flavor: kein Log (nur Modal). Krise/Good weiter im Stammtisch.
    if (def.kind !== 'flavor') {
      const logTone = def.kind === 'crisis' ? 'crisis' : 'money'
      const logText =
        def.kind === 'crisis'
          ? LOG_TEMPLATES.crisisResolved(def.title, choice.label)
          : LOG_TEMPLATES.eventResolved(def.title, choice.label)
      next.log = pushLog(s, logText, logTone)
    }
    set(next)
  },

  dismissOffline: () => set({ offlineReport: null }),

  dismissMonthlyReport: () => set({ monthlyReport: null }),

  resolveRivalEvent: (choice) => {
    const s = get()
    const ev = s.activeRivalEvent
    if (!ev) return

    if (choice === 'fight' && ev.kind === 'steal') {
      if (s.vereinKasse < RIVAL_RATES.fightCost) {
        set({ ...withToast(s, 'Kasse reicht nicht zum Gegenhalten.', 'warn') })
        return
      }
      const recovered =
        RIVAL_RATES.fightRecoverMin +
        Math.floor(
          Math.random() * (RIVAL_RATES.fightRecoverMax - RIVAL_RATES.fightRecoverMin + 1),
        )
      let cscs = s.cscs
      if (ev.targetCscId) {
        cscs = s.cscs.map((c) =>
          c.id === ev.targetCscId
            ? { ...c, members: clampCscMembers(c.members + Math.min(recovered, ev.pendingLoss ?? 0)) }
            : c,
        )
      }
      set({
        activeRivalEvent: null,
        vereinKasse: s.vereinKasse - RIVAL_RATES.fightCost,
        cscs,
        mitglieder: syncMitgliederFromClubs(cscs),
        rivals: s.rivals.filter((r) => r.id !== ev.rivalId),
        log: pushLog(
          s,
          `Gegenhalten vs ${ev.rivalName}: Mitglieder gesichert, Rivale zieht den Schwanz ein.`,
          'money',
        ),
        ...withToast(s, `Rivale ${ev.rivalName} abgeschmettert`, 'info'),
      })
      return
    }

    if (choice === 'pr') {
      set({
        activeRivalEvent: null,
        verdacht: clamp(s.verdacht - 3, 0, 100),
        vertrauen: clamp(s.vertrauen + 4, 0, 100),
        prBarometer: clamp(s.prBarometer + 8, 0, 100),
        log: pushLog(s, `PR gegen ${ev.rivalName}: Nebelkerze gezündet.`, 'info'),
        ...withToast(s, 'PR-Nebel liegt – StA etwas runter', 'info'),
      })
      return
    }

    // ignore
    if (ev.kind === 'steal' && ev.targetCscId && ev.pendingLoss) {
      const cscs = s.cscs.map((c) =>
        c.id === ev.targetCscId
          ? { ...c, members: Math.max(5, c.members - ev.pendingLoss!) }
          : c,
      )
      set({
        activeRivalEvent: null,
        cscs,
        mitglieder: syncMitgliederFromClubs(cscs),
        log: pushLog(
          s,
          `${ev.rivalName} wirbt ${ev.pendingLoss} Mitglieder von ${ev.targetName} ab.`,
          'warn',
        ),
        ...withToast(s, `${ev.pendingLoss} Mitgl. abgeworben`, 'warn'),
      })
      return
    }
    set({
      activeRivalEvent: null,
      log: pushLog(s, `${ev.rivalName} bleibt am Horizont – Aussitzen gewählt.`, 'warn'),
    })
  },

  resumeCatchUp: () => {
    const state = get()
    const elapsed = Date.now() - state.lastTick
    if (elapsed <= 15_000) {
      // Kurzer Gap: Tick ohne Catch-up-Rekursionspfad
      const now = Date.now()
      const dt = Math.min(elapsed, 5_000)
      if (dt < TICK_MS * 0.5) return
      let s = applyDelta({ ...state, lastTick: state.lastTick + dt }, dt)
      s = tryPassiveScout(s, now)
      if (now - s.lastSave > AUTOSAVE_MS) {
        s.lastSave = now
        persist(s)
      }
      set(s)
      return
    }
    const sim = simulateOffline(state, Math.min(MAX_OFFLINE_MS, elapsed))
    persist(sim)
    set(sim)
  },

  openPrestige: () => set({ prestigeOpen: true }),
  closePrestige: () => set({ prestigeOpen: false }),
  closeVictoryModal: () => set({ victoryModal: null }),

  doPrestige: (boost) => {
    const s = get()
    if (s.privatVermoegen < RATES.prestigeMinPrivat && s.verdacht < 80) return
    const kept = s.privatVermoegen
    const level = s.finanzhaiLevel + 1
    const boostOverrides: Partial<GameState> = {}
    if (boost === 'scout') {
      boostOverrides.shadyOwned = ['manual_scout']
      boostOverrides.shadyLevel = 1
      boostOverrides.scoutUnlocked = true
    } else if (boost === 'grow') {
      boostOverrides.rooms = createInitialState().rooms.map((r) =>
        r.id === 'keller' ? { ...r, unlocked: true } : r,
      )
      boostOverrides.cannabisVorrat = 80
      boostOverrides.claimedMilestones = ['m25']
      boostOverrides.peakMitglieder = 25
    } else {
      boostOverrides.prBarometer = 55
      boostOverrides.vertrauen = 82
      boostOverrides.verdacht = 2
    }
    const boostLabel =
      boost === 'scout' ? 'Scout-Boost' : boost === 'grow' ? 'Grow-Boost' : 'PR-Boost'
    const fresh = createInitialState({
      finanzhaiLevel: level,
      privatVermoegen: kept,
      totalPrivatEver: s.totalPrivatEver,
      unlockedAchievements: s.unlockedAchievements ?? [],
      unlockedLore: s.unlockedLore ?? [],
      settings: s.settings,
      runId: s.runId + 1,
      ...boostOverrides,
      log: [
        {
          id: logSeq++,
          ts: Date.now(),
          text: `${LOG_TEMPLATES.prestige(level, kept)} Start: ${boostLabel}.`,
          tone: 'shady',
        },
      ],
    })
    persist(fresh)
    set({ ...fresh, prestigeOpen: false })
  },

  save: () => {
    const s = get()
    persist({ ...s, lastSave: Date.now() })
    set({ lastSave: Date.now() })
  },

  exportSave: () => {
    const s = get()
    const {
      floating,
      offlineReport,
      prestigeOpen,
      victoryModal,
      clickPulse,
      uiToast,
      toastQueue,
      shareOpen,
      monthlyReport,
      activeRivalEvent,
      ...rest
    } = s
    void floating
    void offlineReport
    void prestigeOpen
    void victoryModal
    void clickPulse
    void uiToast
    void toastQueue
    void shareOpen
    void monthlyReport
    void activeRivalEvent
    // lastTick unverändert lassen (simulierte Zeit)
    return JSON.stringify(rest, null, 2)
  },

  importSave: (json) => {
    try {
      const parsed = JSON.parse(json)
      // Snapshot = Jetzt: kein zweites Offline-Nachziehen beim Import
      if (parsed && typeof parsed === 'object') {
        ;(parsed as { lastTick?: number }).lastTick = Date.now()
      }
      const migrated = migrateSave(parsed)
      if (!migrated) return false
      migrated.offlineReport = null
      migrated.lastTick = Date.now()
      persist(migrated)
      set(migrated)
      return true
    } catch {
      return false
    }
  },

  clearFloating: (id) =>
    set((s) => ({ floating: s.floating.filter((f) => f.id !== id) })),

  resetHard: () => {
    const fresh = createInitialState()
    persist(fresh)
    set(fresh)
  },
}))

export function getSiphonPreview(state: GameState): string {
  const rate = siphonRate(state)
  const net = cscPrivatEfficiency(state.cscs.length)
  const netHint =
    net < 0.999
      ? ` · Holding-Marge ×${net.toFixed(2)} (${state.cscs.length} CSC)`
      : ' · Holding-Marge voll (Netz)'
  if (rate <= 0) return `Kein Netz-Siphon aktiv${netHint}`
  return `${(rate * 100).toFixed(1)} % Auto-Abfluss · ~${formatEuro(state.vereinKasse * rate)}/Monat${netHint}`
}
