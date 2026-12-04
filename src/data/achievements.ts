import { MAX_VEREINE } from './gameConfig'

export interface AchievementSnapshot {
  mitglieder: number
  privatVermoegen: number
  verdacht: number
  vertrauen: number
  shadyLevel: number
  cscCount: number
  cannabisVorrat: number
  prBarometer: number
  shadyOwned: string[]
}

export interface AchievementDef {
  id: string
  title: string
  description: string
  hidden?: boolean
  check: (s: AchievementSnapshot) => boolean
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'm1000',
    title: '1000 Mitglieder ohne Reue',
    description: 'Erreiche 1.000 Mitglieder im Imperium.',
    check: (s) => s.mitglieder >= 1000,
  },
  {
    id: 'pr_shield',
    title: 'Presseprofi mit Beißhemmung',
    description: 'Erreiche ein PR-Barometer von mindestens 40.',
    check: (s) => s.prBarometer >= 40,
  },
  {
    id: 'kilo_lager',
    title: 'Kilokeller Deluxe',
    description: 'Halte mindestens 1 kg Cannabis-Vorrat im Lager.',
    check: (s) => s.cannabisVorrat >= 1000,
  },
  {
    id: 'hai_level',
    title: 'Finanzhai im Flachwasser',
    description: 'Horte mindestens 5 Mio € Privatvermögen.',
    check: (s) => s.privatVermoegen >= 5_000_000,
  },
  {
    id: 'eiskalt',
    title: 'Eiskalt seriös',
    description: 'Halte Vertrauen ≥ 85 und Verdacht ≤ 20 gleichzeitig.',
    check: (s) => s.vertrauen >= 85 && s.verdacht <= 20,
  },
  {
    id: 'boardroom_smoke',
    title: 'Vorstandsnebel Stufe Rot',
    description: 'Erreiche Shady-Level 30.',
    check: (s) => s.shadyLevel >= 30,
  },
  {
    id: 'warteliste_satire',
    title: 'Aufnahmestopp-Premium',
    description: 'Kaufe „Warteliste“ und erreiche 2.500 Mitglieder.',
    hidden: true,
    check: (s) => s.shadyOwned.includes('warteliste') && s.mitglieder >= 2500,
  },
  {
    id: 'token_sermon',
    title: 'Token-Predigt Any%',
    description: 'Kaufe „Tokens sind kein Geld ×2“ und erreiche PR-Barometer 60.',
    hidden: true,
    check: (s) => s.shadyOwned.includes('tokenupsell') && s.prBarometer >= 60,
  },
  {
    id: 'mute_meta',
    title: 'Mute-Button Governance',
    description: 'Erreiche KI-Ops und Shady-Level 40.',
    hidden: true,
    check: (s) => s.shadyOwned.includes('lead_ki_ops') && s.shadyLevel >= 40,
  },
  {
    id: 'adac_180',
    title: 'GrünPannenhilfe 180/180',
    description: `Kaufe „ADAC für Cannabis“ und erreiche ${MAX_VEREINE}/${MAX_VEREINE} Vereine.`,
    hidden: true,
    check: (s) => s.shadyOwned.includes('cannabis_adac') && s.cscCount >= MAX_VEREINE,
  },
]

export function getUnlockedAchievements(snapshot: AchievementSnapshot): AchievementDef[] {
  return ACHIEVEMENTS.filter((a) => a.check(snapshot))
}

