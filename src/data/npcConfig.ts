/** NPC-Mitglieder: Stats, Rollen, Traits */

import { RATES } from './gameConfig'

export type NpcStat = 'koerperlich' | 'geistig' | 'linientreue'
export type NpcRole = 'idle' | 'vorstand' | 'anbau' | 'ausgabe' | 'ernte'

export interface NpcRoleDef {
  id: NpcRole
  label: string
  /** Kurzes Button-Label (kein Wort-Abschneiden) */
  shortLabel: string
  description: string
  primary: NpcStat[]
  preferLow?: NpcStat[]
  minLinientreue?: number
  /**
   * Max. NPCs dieser Rolle **pro CSC** (nicht global).
   * Sonst blockieren 10 Abpacken-Slots das ganze Imperium.
   */
  maxSlots: number
  /** @deprecated Immer 0 – NPCs sind Ehrenamt */
  wageMult: number
}

export const NPC_ROLES: NpcRoleDef[] = [
  {
    id: 'vorstand',
    label: 'Vorstand',
    shortLabel: 'Vorstand',
    description:
      'Ehrenamt. Neuen CSC nur mit Trait „Vorstandskandidat“; bestehende Clubs reichen hohe Linientreue. Linientreue → Privat, Geist → Wachstum.',
    primary: ['linientreue', 'geistig'],
    maxSlots: 1,
    wageMult: 0,
  },
  {
    id: 'anbau',
    label: 'Anbau / Ernten',
    shortLabel: 'Anbau',
    description:
      'Körperlich: Zelte, Schimmel – und Auto-Ernte der reifen Pflanzen → Roh-Vorrat. Pro Club begrenzt.',
    primary: ['koerperlich'],
    maxSlots: 8,
    wageMult: 0,
  },
  {
    id: 'ernte',
    label: 'Abpacken',
    shortLabel: 'Packen',
    description:
      'Körperlich + Intelligenz: Roh → abgepackt. Das ist Abpacken, nicht das Abernten der Pflanzen. Pro Club begrenzt.',
    primary: ['koerperlich', 'geistig'],
    maxSlots: 8,
    wageMult: 0,
  },
  {
    id: 'ausgabe',
    label: 'Ausgabe',
    shortLabel: 'Ausgabe',
    description:
      'Intelligenz sehr wichtig – Gramm, Tokens, Wartelisten. Pro Club begrenzt.',
    primary: ['geistig'],
    maxSlots: 8,
    wageMult: 0,
  },
]

/** Belegte Rollen-Slots an einem CSC (Vorstand = 1 Leitung). */
export function roleUsedOnCsc(
  npcs: { role: string; assignedCscId: string | null }[],
  role: string,
  cscId: string,
): number {
  if (role === 'vorstand') {
    return npcs.filter((n) => n.role === 'vorstand' && n.assignedCscId === cscId).length
  }
  return npcs.filter((n) => n.role === role && n.assignedCscId === cscId).length
}

export const NPC_FIRST_NAMES = [
  'Klaus', 'Helga', 'Detlef', 'Sabine', 'Uwe', 'Birgit', 'Ralf', 'Monika', 'Horst', 'Beate',
  'Jürgen', 'Andrea', 'Wolfgang', 'Petra', 'Dieter', 'Susanne', 'Bernd', 'Ingrid', 'Frank', 'Heike',
  'Torsten', 'Katrin', 'Stefan', 'Anja', 'Markus', 'Claudia', 'Thomas', 'Nicole', 'Michael', 'Nadine',
  'Patrick', 'Laura', 'Dennis', 'Julia', 'Kevin', 'Lisa', 'Tim', 'Sarah', 'Jan', 'Anna',
]

export const NPC_LAST_NAMES = [
  'Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann',
  'Schäfer', 'Koch', 'Bauer', 'Richter', 'Klein', 'Wolf', 'Schröder', 'Neumann', 'Schwarz', 'Zimmermann',
  'Braun', 'Krüger', 'Hofmann', 'Hartmann', 'Lange', 'Schmitt', 'Werner', 'Schmitz', 'Krause', 'Meier',
]

export interface MemberNpcSeed {
  name: string
  koerperlich: number
  geistig: number
  linientreue: number
  vorstandKandidat: boolean
}

export function rollNpcStats(
  rng = Math.random,
  kandidatChance: number = RATES.vorstandKandidatChance,
): Omit<MemberNpcSeed, 'name'> {
  const roll = () => Math.max(5, Math.min(99, Math.floor(15 + rng() * 75)))
  let koerperlich = roll()
  let geistig = roll()
  let linientreue = roll()
  let vorstandKandidat = rng() < Math.max(0, Math.min(1, kandidatChance))

  if (vorstandKandidat) {
    // Kandidaten sind etwas „brauchbarer“, aber nicht immer ideal
    linientreue = Math.max(linientreue, 45 + Math.floor(rng() * 40))
    geistig = 20 + Math.floor(rng() * 60)
  }
  if (rng() < 0.1) {
    koerperlich = 78 + Math.floor(rng() * 21)
  }
  if (rng() < 0.1) {
    geistig = 78 + Math.floor(rng() * 21)
  }

  return { koerperlich, geistig, linientreue, vorstandKandidat }
}

export function randomNpcName(rng = Math.random): string {
  const first = NPC_FIRST_NAMES[Math.floor(rng() * NPC_FIRST_NAMES.length)]
  const last = NPC_LAST_NAMES[Math.floor(rng() * NPC_LAST_NAMES.length)]
  return `${first} ${last}`
}

export function npcFitness(
  stats: { koerperlich: number; geistig: number; linientreue: number },
  role: NpcRole,
): number {
  if (role === 'idle') return 0
  const def = NPC_ROLES.find((r) => r.id === role)
  if (!def) return 0

  if (role === 'vorstand') {
    return Math.round(stats.linientreue * 0.55 + stats.geistig * 0.45 + stats.koerperlich * 0.1)
  }

  let score = 0
  for (const p of def.primary) {
    score += stats[p]
  }
  score /= def.primary.length
  return Math.round(score)
}

/** Für Rollen-Zuweisung an bestehende CSCs (nicht Gründung). */
export function isVorstandSuitable(stats: {
  linientreue: number
  geistig: number
  vorstandKandidat?: boolean
}): boolean {
  void stats.geistig
  if (stats.vorstandKandidat) return true
  return stats.linientreue >= RATES.vorstandMinLinientreue
}

export function isVorstandKandidat(npc: { vorstandKandidat?: boolean }): boolean {
  return !!npc.vorstandKandidat
}

export function roleLabel(role: NpcRole): string {
  if (role === 'idle') return 'Ohne Stelle'
  return NPC_ROLES.find((r) => r.id === role)?.label ?? role
}
