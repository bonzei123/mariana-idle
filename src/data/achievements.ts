import { GOAL_PRIVAT, MAX_MEMBERS_PER_CSC, MAX_VEREINE } from './gameConfig'

/** Hardcap Imperium: 180 × 500 */
const MAX_EMPIRE_MEMBERS = MAX_VEREINE * MAX_MEMBERS_PER_CSC

export interface AchievementSnapshot {
  mitglieder: number
  privatVermoegen: number
  totalPrivatEver: number
  verdacht: number
  vertrauen: number
  shadyLevel: number
  cscCount: number
  /** Roh + getrimmt */
  lagerGram: number
  cannabisVorrat: number
  trimmedBuffer: number
  prBarometer: number
  shadyOwned: string[]
  staffCount: number
  roomsUnlocked: number
  hasLoyalVorstand: boolean
  hasKiLeitung: boolean
}

export type AchievementCategory =
  | 'lager'
  | 'privat'
  | 'vereine'
  | 'mitglieder'
  | 'pr'
  | 'misc'
  | 'hidden'

export interface AchievementDef {
  id: string
  title: string
  description: string
  category: AchievementCategory
  hidden?: boolean
  check: (s: AchievementSnapshot) => boolean
}

export const ACHIEVEMENTS: AchievementDef[] = [
  // —— Lager ——
  {
    id: 'kilo_lager',
    title: 'Kilokeller Deluxe',
    description: 'Mindestens 1 kg Gesamtbestand (Roh + abgepackt).',
    category: 'lager',
    check: (s) => s.lagerGram >= 1_000,
  },
  {
    id: 'lager_5kg',
    title: 'Fünf Kilo Realismus',
    description: '5 kg auf Lager – die Regale ächzen schon.',
    category: 'lager',
    check: (s) => s.lagerGram >= 5_000,
  },
  {
    id: 'lager_25kg',
    title: 'Lagerhallen-Folie',
    description: '25 kg Bestand. Verderb ist „Prozessoptimierung“.',
    category: 'lager',
    check: (s) => s.lagerGram >= 25_000,
  },
  {
    id: 'lager_100kg',
    title: 'Nils’ feuchtes Tonnenlager',
    description:
      '100 kg „kein Verkauf“. Der Keller weint, Verderb heißt Prozess. Nils ruft das Erfolg.',
    category: 'lager',
    check: (s) => s.lagerGram >= 100_000,
  },

  // —— Privatvermögen: 10k → 100k → 1M → 5M → 10M → 100M → 1 Mrd ——
  {
    id: 'privat_10k',
    title: '10k Privat',
    description: '10.000 € Privatvermögen.',
    category: 'privat',
    check: (s) => s.privatVermoegen >= 10_000,
  },
  {
    id: 'privat_100k',
    title: '100k Privat',
    description: '100.000 € Privatvermögen.',
    category: 'privat',
    check: (s) => s.privatVermoegen >= 100_000,
  },
  {
    id: 'privat_1m',
    title: '1 Mio Privat',
    description: '1.000.000 € Privatvermögen.',
    category: 'privat',
    check: (s) => s.privatVermoegen >= 1_000_000,
  },
  {
    id: 'hai_level',
    title: '5 Mio Privat',
    description: '5.000.000 € Privatvermögen.',
    category: 'privat',
    check: (s) => s.privatVermoegen >= 5_000_000,
  },
  {
    id: 'privat_10m',
    title: '10 Mio Privat',
    description: '10.000.000 € Privatvermögen.',
    category: 'privat',
    check: (s) => s.privatVermoegen >= 10_000_000,
  },
  {
    id: 'privat_100m',
    title: '100 Mio Privat',
    description: '100.000.000 € Privatvermögen.',
    category: 'privat',
    check: (s) => s.privatVermoegen >= 100_000_000,
  },
  {
    id: 'privat_goal',
    title: 'Nils’ Offshore-Orgasmus',
    description: `${(GOAL_PRIVAT / 1_000_000_000).toFixed(0)} Mrd € privat – Verein „ermöglicht“, GmbH atmet. Hauptziel erreicht.`,
    category: 'privat',
    check: (s) => s.privatVermoegen >= GOAL_PRIVAT,
  },

  // —— Vereine ——
  {
    id: 'csc_2',
    title: 'Zweiter Verein!',
    description: 'Gründe den 2. CSC.',
    category: 'vereine',
    check: (s) => s.cscCount >= 2,
  },
  {
    id: 'csc_10',
    title: 'Zehn Zellen Plan',
    description: '10 CSCs im Imperium.',
    category: 'vereine',
    check: (s) => s.cscCount >= 10,
  },
  {
    id: 'csc_50',
    title: 'Fünfzig Folien-Vereine',
    description: '50 CSCs – die Folie braucht mehr Folie.',
    category: 'vereine',
    check: (s) => s.cscCount >= 50,
  },
  {
    id: 'csc_100',
    title: 'Hundert Clubs, ein Excel',
    description: '100 CSCs.',
    category: 'vereine',
    check: (s) => s.cscCount >= 100,
  },
  {
    id: 'csc_180',
    title: `Nils’ ${MAX_VEREINE}-Zellen-Reich`,
    description: `Alle ${MAX_VEREINE} CSCs. Eine Folie, ${MAX_VEREINE} Stempel, null Demokratie.`,
    category: 'vereine',
    check: (s) => s.cscCount >= MAX_VEREINE,
  },

  // —— Mitglieder ——
  {
    id: 'm100',
    title: 'Hundert ohne Reue',
    description: '100 Mitglieder im Imperium.',
    category: 'mitglieder',
    check: (s) => s.mitglieder >= 100,
  },
  {
    id: 'm500',
    title: 'Expansion freigeschaltet',
    description: '500 Mitglieder – CSC-Tab öffnet sich.',
    category: 'mitglieder',
    check: (s) => s.mitglieder >= 500,
  },
  {
    id: 'm1000',
    title: '1000 Mitglieder ohne Reue',
    description: '1.000 Mitglieder im Imperium.',
    category: 'mitglieder',
    check: (s) => s.mitglieder >= 1000,
  },
  {
    id: 'm5000',
    title: 'Fünftausend Wartende',
    description: '5.000 Imperiums-Mitglieder.',
    category: 'mitglieder',
    check: (s) => s.mitglieder >= 5_000,
  },
  {
    id: 'm25000',
    title: 'Landesverband-Light',
    description: '25.000 Mitglieder – rein zufällig.',
    category: 'mitglieder',
    check: (s) => s.mitglieder >= 25_000,
  },
  {
    id: 'm90000',
    title: 'Nils’ feuchter Traum',
    description: `${MAX_EMPIRE_MEMBERS.toLocaleString('de-DE')} Mitgl. (${MAX_VEREINE}×${MAX_MEMBERS_PER_CSC}). Jeder zahlt, keiner fragt, Folie nickt.`,
    category: 'mitglieder',
    check: (s) => s.mitglieder >= MAX_EMPIRE_MEMBERS,
  },

  // —— PR / Image ——
  {
    id: 'pr_shield',
    title: 'Presseprofi mit Beißhemmung',
    description: 'PR-Barometer mindestens 40 (Schild).',
    category: 'pr',
    check: (s) => s.prBarometer >= 40,
  },
  {
    id: 'pr_80',
    title: 'Dauerhafte Pressemap',
    description: 'PR-Barometer mindestens 80.',
    category: 'pr',
    check: (s) => s.prBarometer >= 80,
  },
  {
    id: 'pr_100',
    title: 'Nils’ Unantastbarkeits-Rundmail',
    description:
      'PR-Barometer 100. Kritik ist „Fake News“, Applaus ist Governance.',
    category: 'pr',
    check: (s) => s.prBarometer >= 100,
  },

  // —— Misc ——
  {
    id: 'eiskalt',
    title: 'Eiskalt seriös',
    description: 'Vertrauen ≥ 85 und Verdacht ≤ 20 gleichzeitig.',
    category: 'misc',
    check: (s) => s.vertrauen >= 85 && s.verdacht <= 20,
  },
  {
    id: 'boardroom_smoke',
    title: 'Vorstandsnebel Stufe Rot',
    description: 'Shady-Level 30.',
    category: 'misc',
    check: (s) => s.shadyLevel >= 30,
  },
  {
    id: 'shady_50',
    title: 'Nils’ Braun-Grün-Orgachart',
    description:
      'Shady-Level 50. Linientreue über Intelligenz – Absicht, nicht Bug.',
    category: 'misc',
    check: (s) => s.shadyLevel >= 50,
  },
  {
    id: 'eiskalt_nils',
    title: 'Nils’ heilige Unschuld',
    description:
      'Vertrauen 100, Verdacht 0. So sauber, dass sogar der StA glaubt, er sei Mitglied.',
    category: 'misc',
    check: (s) => s.vertrauen >= 100 && s.verdacht <= 0,
  },
  {
    id: 'erste_halle',
    title: 'Raus aus dem Keller',
    description: 'Mindestens zwei Grow-Räume freigeschaltet.',
    category: 'misc',
    check: (s) => s.roomsUnlocked >= 2,
  },
  {
    id: 'scheinvertrag_1',
    title: 'Erster Scheinvertrag',
    description: 'Stelle mindestens einen Scheinvertrag ein.',
    category: 'misc',
    check: (s) => s.staffCount >= 1,
  },
  {
    id: 'loyal_vorstand',
    title: 'Delegation mit Linientreue',
    description: 'Setze einen menschlichen Vorstand ein.',
    category: 'misc',
    check: (s) => s.hasLoyalVorstand,
  },
  {
    id: 'ki_leitung',
    title: 'Mute-Button als Organ',
    description: 'Lass einen CSC von KI leiten.',
    category: 'misc',
    check: (s) => s.hasKiLeitung,
  },
  {
    id: 'trimmed_ready',
    title: 'Abpack-Puffer voll',
    description: 'Mindestens 2 kg abgepackt bereit zur Ausgabe.',
    category: 'misc',
    check: (s) => s.trimmedBuffer >= 2_000,
  },

  // —— Hidden ——
  {
    id: 'warteliste_satire',
    title: 'Aufnahmestopp-Premium',
    description: 'Kaufe „Warteliste“ und erreiche 2.500 Mitglieder.',
    category: 'hidden',
    hidden: true,
    check: (s) => s.shadyOwned.includes('warteliste') && s.mitglieder >= 2500,
  },
  {
    id: 'token_sermon',
    title: 'Token-Predigt Any%',
    description: 'Kaufe „Tokens sind kein Geld ×2“ und halte PR-Schild aktiv (Barometer ≥ 40).',
    category: 'hidden',
    hidden: true,
    check: (s) => s.shadyOwned.includes('tokenupsell') && s.prBarometer >= 40,
  },
  {
    id: 'mute_meta',
    title: 'Mute-Button Governance',
    description: 'KI-Ops + KI-Leitung an mindestens einem CSC (Combo, kein reines Level-Ziel).',
    category: 'hidden',
    hidden: true,
    check: (s) => s.shadyOwned.includes('lead_ki_ops') && s.hasKiLeitung,
  },
  {
    id: 'adac_180',
    title: 'Nils’ Pannenhilfe fürs Reich',
    description: `ADAC für Cannabis + ${MAX_VEREINE} Vereine (Combo: Skill und Cap, kein Doppel von „Zellen-Reich“ allein).`,
    category: 'hidden',
    hidden: true,
    check: (s) => s.shadyOwned.includes('cannabis_adac') && s.cscCount >= MAX_VEREINE,
  },
  {
    id: 'ever_10m',
    title: 'Nils’ Blutkreislauf (Lifetime)',
    description:
      'Jemals 100 Mio € privat angesammelt – auch nach Prestige. Absichtlich höher als die 10-Mio-Momentaufnahme.',
    category: 'hidden',
    hidden: true,
    check: (s) => s.totalPrivatEver >= 100_000_000,
  },
]

/** Pro Sparte: freigeschaltete + höchstens ein nächstes „???“. */
export function revealCategoryAchievements(
  category: AchievementCategory,
  unlockedIds: string[],
): {
  shown: { def: AchievementDef; unlocked: boolean }[]
  done: number
  total: number
} {
  const items = ACHIEVEMENTS.filter((a) => a.category === category)
  const have = new Set(unlockedIds)
  const unlocked = items.filter((a) => have.has(a.id))
  const next = items.find((a) => !have.has(a.id)) ?? null
  const shown: { def: AchievementDef; unlocked: boolean }[] = unlocked.map((def) => ({
    def,
    unlocked: true,
  }))
  if (next) shown.push({ def: next, unlocked: false })
  return { shown, done: unlocked.length, total: items.length }
}

export const ACHIEVEMENT_CATEGORY_LABEL: Record<AchievementCategory, string> = {
  lager: 'Lager',
  privat: 'Privatvermögen',
  vereine: 'Vereine',
  mitglieder: 'Mitglieder',
  pr: 'PR',
  misc: 'Sonstiges',
  hidden: 'Geheim',
}

/** Aktuell erfüllte Achievements (Live-Check, ohne Persistenz). */
export function getUnlockedAchievements(snapshot: AchievementSnapshot): AchievementDef[] {
  return ACHIEVEMENTS.filter((a) => a.check(snapshot))
}

/** Neu freigeschaltet seit dem gespeicherten Satz. */
export function newlyUnlockedAchievements(
  snapshot: AchievementSnapshot,
  already: string[],
): AchievementDef[] {
  const have = new Set(already)
  return ACHIEVEMENTS.filter((a) => a.check(snapshot) && !have.has(a.id))
}

export function mergeAchievementIds(already: string[], add: string[]): string[] {
  const set = new Set(already)
  for (const id of add) set.add(id)
  return ACHIEVEMENTS.map((a) => a.id).filter((id) => set.has(id))
}
