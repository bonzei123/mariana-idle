import { UI_COPY, clamp, type CscManager } from '../data/gameConfig'

export interface ClubLike {
  id: string
  cityId: string
  name: string
  region: string
  members: number
  manager: CscManager
  managerNpcId: string | null
  hasStrohmann: boolean
  isHq: boolean
}

export interface NpcLike {
  linientreue: number
  geistig: number
}

export function createHqClub(members: number): ClubLike {
  return {
    id: 'csc-hq',
    cityId: 'goettingen',
    name: UI_COPY.vereinName,
    region: 'Niedersachsen',
    members,
    manager: 'player',
    managerNpcId: null,
    hasStrohmann: false,
    isHq: true,
  }
}

export function clubCanOperate(club: ClubLike | undefined | null): boolean {
  if (!club) return false
  if (club.isHq || club.manager === 'player') return true
  return club.manager === 'loyal' || club.manager === 'ki'
}

export function getActiveClub<T extends ClubLike>(
  cscs: T[],
  activeCscId: string,
): T | undefined {
  return cscs.find((c) => c.id === activeCscId) ?? cscs.find((c) => c.isHq) ?? cscs[0]
}

/** HQ-Mitglieder = globales `mitglieder`; Filialen zählen separat. */
export function totalEmpireMembers(mitglieder: number, cscs: ClubLike[]): number {
  const branches = cscs.filter((c) => !c.isHq).reduce((a, c) => a + c.members, 0)
  return mitglieder + branches
}

export function syncHqMembers<T extends ClubLike>(
  mitglieder: number,
  cscs: T[],
): T[] {
  return cscs.map((c) =>
    c.isHq
      ? { ...c, members: mitglieder, manager: 'player' as CscManager, managerNpcId: null }
      : c,
  )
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
  return Math.floor(1 + geist * 6 + treue * 1.5)
}

export function ensureHqPresent<T extends ClubLike>(cscs: T[], mitglieder: number): T[] {
  const hq = createHqClub(mitglieder) as T
  if (cscs.some((c) => c.isHq || c.id === 'csc-hq')) {
    return cscs.map((c) =>
      c.isHq || c.id === 'csc-hq'
        ? ({ ...c, isHq: true, manager: 'player' as CscManager, members: mitglieder, managerNpcId: null } as T)
        : ({ ...c, isHq: false } as T),
    )
  }
  return [hq, ...cscs.map((c) => ({ ...c, isHq: false }) as T)]
}
