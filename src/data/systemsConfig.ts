/** Neue Systeme: Saison, Rivalen, PR, Qualität, Weekly, Tutorial, Hinweise. */

export type SeasonId = 'silvester' | 'sommerloch' | 'wahlkampf' | 'normal'

export interface SeasonDef {
  id: SeasonId
  name: string
  description: string
  /** Monate in Spielzeit (jeder settleMonth tickt einen „Monat“) bis Wechsel-Chance */
  memberIncomeMult: number
  trustDecayMult: number
  verdachtMult: number
  demandMult: number
}

export const SEASONS: SeasonDef[] = [
  {
    id: 'normal',
    name: 'Alltag',
    description: 'Keine besonderen Effekte.',
    memberIncomeMult: 1,
    trustDecayMult: 1,
    verdachtMult: 1,
    demandMult: 1,
  },
  {
    id: 'silvester',
    name: 'Silvester-Nachfrage',
    description: 'Mitglieder zahlen und fordern mehr. Kasse +++, Bedarf hoch.',
    memberIncomeMult: 1.35,
    trustDecayMult: 1.15,
    verdachtMult: 1.05,
    demandMult: 1.4,
  },
  {
    id: 'sommerloch',
    name: 'Sommerloch',
    description: 'Ruhige Zeit. Weniger Beiträge, weniger Druck.',
    memberIncomeMult: 0.75,
    trustDecayMult: 0.7,
    verdachtMult: 0.8,
    demandMult: 0.65,
  },
  {
    id: 'wahlkampf',
    name: 'Wahlkampf-Aufregung',
    description: 'Politik schaut hin. Verdacht steigt, Rhetorik zählt.',
    memberIncomeMult: 1.1,
    trustDecayMult: 1.25,
    verdachtMult: 1.45,
    demandMult: 1.1,
  },
]

export const SEASON_RATES = {
  monthsPerSeasonMin: 3,
  monthsPerSeasonMax: 5,
} as const

export const PR_RATES = {
  cost: 900,
  verdachtReduction: 7,
  trustGain: 2,
  cooldownMs: 10_000,
  barometerMax: 100,
  barometerPerPress: 12,
  /** Früher 4 – AFK leerte das Barometer in Minuten. */
  barometerDecayPerMonth: 0.55,
  /** Offline: Decay zusätzlich dämpfen (wie Vertrauen). */
  offlineDecayMult: 0.2,
  /** Passive PR / Spielmonat (vor Decay). */
  passiveBase: 0.12,
  passiveFromTrustAt: 50,
  passiveFromTrust: 0.35,
  passiveFromHotline: 0.45,
  passiveFromSchild: 1.05,
  passiveFromLawyer: 0.3,
  /** Ab diesem Barometer: −Verdacht-Idle */
  shieldAt: 40,
  shieldVerdachtMult: 0.7,
} as const

export const QUALITY_RATES = {
  /** 0–100 Charge-Qualität */
  start: 70,
  goodHarvestBump: 4,
  moldHit: 18,
  ventSaveHit: 3,
  trustFromGoodPerMonth: 1.5, // wenn quality >= 75
  trustFromBadPerMonth: 4, // wenn quality < 40
  crisisBiasIfBad: 0.15, // extra crisis chance
} as const

export const RIVAL_RATES = {
  unlockAtMitglieder: 120,
  maxRivals: 8,
  stealChancePerMonth: 0.35,
  stealMembersMin: 1,
  stealMembersMax: 4,
  fightCost: 4_000, // PR/Abwerbung zurück
  fightRecoverMin: 2,
  fightRecoverMax: 6,
} as const

export const BLACKBOX_RATES = {
  upgradeId: 'blackbox',
  siphonBonus: 0.08,
  crisisCountdownMult: 0.65, // kürzere Timer
  monthsActive: 2, // nach Aktivierung
  reactivationCost: 25_000,
} as const

/** Schwarzmarkt (Abpacken & Ausgabe): Ware. Compliance/Quittung sitzen in der Zentrale. */
export const STREET_SALE = {
  /** € Privat pro Gramm */
  euroPerGram: 11,
  verdachtPer100g: 3.5,
  trustPer100g: 1.2,
  minGrams: 80,
  maxGrams: 2_500,
  cooldownMs: 14_000,
  /** Skill schwarz_netz */
  skillId: 'schwarz_netz',
  skillEuroMult: 1.25,
  skillVerdachtMult: 0.72,
} as const

export const DONATION_SCAM = {
  /** Anteil der Kasse der als „Spende“ privat landet */
  privatRatio: 0.55,
  minTake: 1_500,
  maxTake: 80_000,
  verdachtFlat: 5,
  trustHit: 3,
  cooldownMs: 25_000,
} as const

export const SILENCE_MONEY = {
  costPrivat: 1_800,
  verdachtReduce: 9,
  cooldownMs: 28_000,
} as const

export const BURN_STOCK = {
  minGrams: 200,
  maxGrams: 5_000,
  verdachtReducePer100g: 0.9,
  trustHitFlat: 2,
  cooldownMs: 18_000,
} as const

export const FAKE_AUDIT = {
  costKasse: 2_800,
  verdachtReduce: 8,
  strukturGain: 3,
  cooldownMs: 40_000,
} as const

export const WEEKLY_RATES = {
  storageKey: 'mariana-weekly-seed-v1',
  /** Privatvermögen-Delta in der ISO-Woche */
} as const

export const TUTORIAL_TIPS = [
  {
    id: 'tip_bud',
    text: 'Zentrale: Knospe tippen = Mitglieder + Token in die Kasse. Tokens sind „kein Geld“ – fühlen sich teuer an.',
  },
  {
    id: 'tip_grow',
    text: 'Anbau ab 25 Mitgl.: Pflanzen reifen, Ernte → Roh. Abpacken & Ausgabe: abpacken und ausgeben.',
  },
  {
    id: 'tip_skills',
    text: 'Ab 120 Mitgl.: Skills → Büro → Mitglieder-Scouting (manuell). Sonst kein 2. CSC.',
  },
  {
    id: 'tip_npc',
    text: 'Team-Tab: Scouten. Selten: Vorstandskandidat. Nur der gründet neue CSCs – „geeignet“ reicht nicht.',
  },
  {
    id: 'tip_expand',
    text: 'CSCs-Tab ab 500 Mitgl.: Kandidat + Kasse = zweiter Verein. Danach endet dieses Tutorial.',
  },
] as const

export const TUTORIAL_MS = 5 * 60 * 1000 // 5 Minuten

export function isoWeekKey(d = new Date()): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

export interface WeeklyRecord {
  week: string
  bestPrivatDelta: number
  bestPrivatEnd: number
  runs: number
}

export function loadWeekly(): WeeklyRecord {
  const week = isoWeekKey()
  try {
    const raw = localStorage.getItem(WEEKLY_RATES.storageKey)
    if (raw) {
      const parsed = JSON.parse(raw) as WeeklyRecord
      if (parsed.week === week) return parsed
    }
  } catch {
    /* ignore */
  }
  return { week, bestPrivatDelta: 0, bestPrivatEnd: 0, runs: 0 }
}

export function saveWeekly(rec: WeeklyRecord) {
  try {
    localStorage.setItem(WEEKLY_RATES.storageKey, JSON.stringify(rec))
  } catch {
    /* ignore */
  }
}

export const RIVAL_NAMES = [
  'GreenLeaf e.V.',
  'Hanfhilfe Nord',
  'CSC Purist',
  'Budgenossenschaft',
  'Tetra Verein',
  'Canapa Collective',
  'Kifferhilfe Süd',
  'Social Smoke Club',
]

export interface RivalClub {
  id: string
  name: string
  cityHint: string
  power: number
}
