import { RATES, UI_COPY, clamp, type CscManager } from '../data/gameConfig'

export interface ClubLike {
  id: string
  cityId: string
  name: string
  region: string
  members: number
  manager: CscManager
  managerNpcId: string | null
  hasStrohmann: boolean
  /** @deprecated Gesamtverein ist kein CSC mehr */
  isHq?: boolean
}

export interface NpcLike {
  linientreue: number
  geistig: number
}

/** Erster CSC beim Spielstart – du leitest ihn persönlich. */
export function createStarterCsc(members: number): ClubLike {
  return {
    id: 'csc-starter',
    cityId: 'goettingen',
    name: `CSC ${UI_COPY.vereinName.split(' ')[0] ?? 'Göttingen'}`,
    region: 'Niedersachsen',
    members,
    manager: 'player',
    managerNpcId: null,
    hasStrohmann: false,
    isHq: false,
  }
}

export function clubCanOperate(club: ClubLike | undefined | null): boolean {
  if (!club) return false
  return club.manager === 'player' || club.manager === 'loyal' || club.manager === 'ki'
}

export function getActiveClub<T extends ClubLike>(cscs: T[], activeCscId: string): T | undefined {
  return cscs.find((c) => c.id === activeCscId) ?? cscs[0]
}

/** Imperium = Summe aller CSC-Mitglieder (Gesamtverein hat keine eigenen). */
export function totalEmpireMembers(cscs: ClubLike[]): number {
  return cscs.reduce((a, c) => a + c.members, 0)
}

export function syncMitgliederFromClubs(cscs: ClubLike[]): number {
  return totalEmpireMembers(cscs)
}

/** Zufälliger operativer CSC für Mitglieder-Akquise. */
export function pickRandomOperableClub<T extends ClubLike>(cscs: T[], rng = Math.random): T | undefined {
  const pool = cscs.filter((c) => clubCanOperate(c))
  if (pool.length === 0) return cscs[0]
  return pool[Math.floor(rng() * pool.length)]
}

/** Linientreue → mehr Privat-Abfluss; Geistig → weniger Abfluss. */
export function vorstandSiphonShare(npc: NpcLike | undefined): number {
  if (!npc) return 0.04
  const treue = npc.linientreue / 100
  const geist = npc.geistig / 100
  return clamp(0.015 + treue * 0.1 - geist * 0.045, 0.01, 0.14)
}

/** Geistig → schnelleres Vereinswachstum. */
export function vorstandGrowthBonus(npc: NpcLike | undefined): number {
  if (!npc) return 0
  const geist = npc.geistig / 100
  const treue = npc.linientreue / 100
  return Math.floor(1 + geist * 4 + treue * 1)
}

/** Mitarbeiter-Slots eines CSC anhand der Mitgliederzahl. */
export function staffSlotsForMembers(members: number): number {
  const raw =
    RATES.staffSlotsBase + Math.floor(Math.max(0, members) / RATES.staffSlotsPerMembers)
  return clamp(raw, RATES.staffSlotsBase, RATES.staffSlotsMaxPerCsc)
}

export function totalStaffSlots(cscs: ClubLike[]): number {
  return cscs.reduce((sum, c) => sum + staffSlotsForMembers(c.members), 0)
}

/** Scout-/Stellen-NPCs (Vorstand zählt nicht als Mitarbeiter-Slot). */
export function isStaffNpc(npc: { role: string }): boolean {
  return npc.role !== 'vorstand'
}

export function usedStaffSlots(
  npcs: { role: string; assignedCscId: string | null }[],
): number {
  return npcs.filter(isStaffNpc).length
}

export function usedStaffSlotsOnCsc(
  npcs: { role: string; assignedCscId: string | null }[],
  cscId: string,
): number {
  return npcs.filter(
    (n) => isStaffNpc(n) && n.role !== 'idle' && n.assignedCscId === cscId,
  ).length
}

export function freeStaffSlotsOnCsc(
  cscs: ClubLike[],
  npcs: { role: string; assignedCscId: string | null }[],
  cscId: string,
): number {
  const club = cscs.find((c) => c.id === cscId)
  if (!club) return 0
  return Math.max(0, staffSlotsForMembers(club.members) - usedStaffSlotsOnCsc(npcs, cscId))
}

/** Alte HQ-CSCs aus Saves entfernen / zu normalen CSCs machen. */
export function stripLegacyHq<T extends ClubLike>(cscs: T[]): T[] {
  const cleaned = cscs
    .filter((c) => !(c.isHq || c.id === 'csc-hq') || cscs.length === 1)
    .map((c) => {
      if (c.isHq || c.id === 'csc-hq') {
        return {
          ...c,
          id: c.id === 'csc-hq' ? 'csc-starter' : c.id,
          isHq: false,
          manager: (c.manager === 'player' ? 'player' : c.manager) as CscManager,
          name: c.name.includes('Gesamtverein') ? 'CSC Göttingen' : c.name,
        } as T
      }
      return { ...c, isHq: false } as T
    })
  return cleaned
}
