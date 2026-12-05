/** Welche Tabs haben gerade eine klickbare Aktion bereit? */

import { GROW_ROOMS, RATES, TABS, type TabId } from '../data/gameConfig'
import { PR_RATES } from '../data/systemsConfig'
import {
  staffSlotsForMembers,
  usedStaffSlotsOnCsc,
  type ClubLike,
} from './vereinLogic'

type AlertState = {
  mitglieder: number
  vereinKasse: number
  privatVermoegen: number
  cannabisVorrat: number
  trimmedBuffer: number
  cooldowns: Record<string, number>
  shadyOwned: string[]
  rooms: { id: string; unlocked: boolean; progress: number }[]
  cscs: ClubLike[]
  npcs: {
    assignedCscId: string | null
    role: string
    vorstandKandidat?: boolean
  }[]
  activeCscId: string
  pipelineJob: { kind: string } | null
  now?: number
}

function tabUnlocked(id: TabId, mitglieder: number): boolean {
  const tab = TABS.find((t) => t.id === id)
  return mitglieder >= (tab?.unlockAtMitglieder ?? 0)
}

export function computeTabAlerts(s: AlertState): Partial<Record<TabId, true>> {
  const now = s.now ?? Date.now()
  const out: Partial<Record<TabId, true>> = {}

  if (tabUnlocked('vorstand', s.mitglieder)) {
    const werbungReady = (s.cooldowns.werbung ?? 0) <= now
    const stammtischReady = (s.cooldowns.stammtisch ?? 0) <= now
    const prCost = Math.floor(
      PR_RATES.cost * (s.shadyOwned.includes('pr_hotline') ? 0.7 : 1),
    )
    const prReady =
      (s.cooldowns.pr ?? 0) <= now &&
      (s.vereinKasse >= prCost || s.privatVermoegen >= prCost)
    if (werbungReady || stammtischReady || prReady) out.vorstand = true
  }

  if (tabUnlocked('anbau', s.mitglieder)) {
    const harvestReady = s.rooms.some(
      (r) => r.unlocked && r.progress >= RATES.manualHarvestMinProgress,
    )
    const canUnlockHall = GROW_ROOMS.some((def) => {
      const room = s.rooms.find((r) => r.id === def.id)
      return (
        !!room &&
        !room.unlocked &&
        s.mitglieder >= def.unlockMitglieder &&
        s.vereinKasse >= def.unlockCost
      )
    })
    if (harvestReady || canUnlockHall) out.anbau = true
  }

  if (tabUnlocked('ernte', s.mitglieder)) {
    const busy = !!s.pipelineJob
    if ((s.cannabisVorrat >= 1 && !busy) || (s.trimmedBuffer >= 1 && !busy)) {
      out.ernte = true
    }
  }

  if (tabUnlocked('personal', s.mitglieder)) {
    const scoutOk =
      s.shadyOwned.includes('manual_scout') || s.shadyOwned.includes('auto_scout')
    if (scoutOk) {
      const active =
        s.cscs.find((c) => c.id === s.activeCscId) ?? s.cscs[0]
      if (active) {
        const used = usedStaffSlotsOnCsc(s.npcs, active.id)
        const cap = staffSlotsForMembers(active.members)
        const cdOk = (s.cooldowns.manualScout ?? 0) <= now
        if (used < cap && cdOk) out.personal = true
      }
    }
  }

  if (tabUnlocked('expansion', s.mitglieder)) {
    const hasKandidat = s.npcs.some((n) => n.vorstandKandidat && n.role === 'idle')
    if (
      hasKandidat &&
      s.cscs.length < 180 &&
      s.vereinKasse >= RATES.branchFoundCost
    ) {
      out.expansion = true
    }
  }

  return out
}
