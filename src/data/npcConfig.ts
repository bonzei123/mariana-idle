/** NPC-Mitglieder: Stats, Rollen, Eignung – Balance ausgelagert. */

export type NpcStat = 'koerperlich' | 'geistig' | 'linientreue'
export type NpcRole = 'idle' | 'vorstand' | 'anbau' | 'ausgabe' | 'ernte'

export interface NpcRoleDef {
  id: NpcRole
  label: string
  description: string
  /** Primärstat(s) */
  primary: NpcStat[]
  /** Für Vorstand: niedrige Werte sind gut */
  preferLow?: NpcStat[]
  minLinientreue?: number
  maxSlots: number
  wageMult: number
}

export const NPC_ROLES: NpcRoleDef[] = [
  {
    id: 'vorstand',
    label: 'Vorstand (linientreu)',
    description:
      'Braucht hohe Linientreue und möglichst wenig Geist – gehorsam, nicht hinterfragend. Sonst: KI-Agent.',
    primary: ['linientreue'],
    preferLow: ['geistig'],
    minLinientreue: 70,
    maxSlots: 100, // ein pro CSC
    wageMult: 1.8,
  },
  {
    id: 'anbau',
    label: 'Anbau / Grow',
    description: 'Körperlich entscheidend: Zelte schleppen, Ernte schleppen, Schimmel schrubben.',
    primary: ['koerperlich'],
    maxSlots: 12,
    wageMult: 1.1,
  },
  {
    id: 'ernte',
    label: 'Ernte / Trimm',
    description: 'Körperlich + etwas Geist: Fingerfertigkeit und Tempo.',
    primary: ['koerperlich', 'geistig'],
    maxSlots: 10,
    wageMult: 1.15,
  },
  {
    id: 'ausgabe',
    label: 'Ausgabe',
    description: 'Geistig sehr wichtig – Gramm, Tokens, Wartelisten und „Behördenlogik“ rechnen.',
    primary: ['geistig'],
    maxSlots: 10,
    wageMult: 1.2,
  },
]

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
}

/** Gewichtete Zufalls-Stats: gelegentlich „Traum-Vorstand“ (treu & dumm). */
export function rollNpcStats(rng = Math.random): Omit<MemberNpcSeed, 'name'> {
  const roll = () => Math.max(5, Math.min(99, Math.floor(15 + rng() * 75)))
  let koerperlich = roll()
  let geistig = roll()
  let linientreue = roll()

  // 12%: linientreuer „idealer“ Vorstandskandidat
  if (rng() < 0.12) {
    linientreue = 75 + Math.floor(rng() * 24)
    geistig = 8 + Math.floor(rng() * 28)
    koerperlich = 20 + Math.floor(rng() * 50)
  }
  // 10%: Grow-Kraftpaket
  if (rng() < 0.1) {
    koerperlich = 78 + Math.floor(rng() * 21)
  }
  // 10%: Rechenkünstler für Ausgabe
  if (rng() < 0.1) {
    geistig = 78 + Math.floor(rng() * 21)
  }

  return { koerperlich, geistig, linientreue }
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

  if (def.minLinientreue && stats.linientreue < def.minLinientreue) {
    return Math.max(0, stats.linientreue - def.minLinientreue) // negativ → 0
  }

  let score = 0
  for (const p of def.primary) {
    score += stats[p]
  }
  score /= def.primary.length

  if (def.preferLow) {
    for (const p of def.preferLow) {
      // niedrig = gut → invertiert
      score += (100 - stats[p]) * 0.85
    }
    score /= 1 + def.preferLow.length * 0.5
  }

  // Vorstand: extra Bonus für dumm+treu
  if (role === 'vorstand') {
    score = stats.linientreue * 1.4 + (100 - stats.geistig) * 1.1 + stats.koerperlich * 0.15
    if (stats.linientreue < 70) score *= 0.25
    if (stats.geistig > 55) score *= 0.55 // zu schlau hinterfragt
  }

  return Math.round(score)
}

export function isVorstandSuitable(stats: {
  linientreue: number
  geistig: number
}): boolean {
  return stats.linientreue >= 70 && stats.geistig <= 45
}

export function roleLabel(role: NpcRole): string {
  if (role === 'idle') return 'Ohne Stelle'
  return NPC_ROLES.find((r) => r.id === role)?.label ?? role
}
