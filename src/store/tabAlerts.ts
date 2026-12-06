/** Welche Tabs haben gerade eine klickbare Aktion bereit? */

import { RATES, TABS, type TabId } from '../data/gameConfig'
import {
  rosterSkillExtraSlots,
  staffSlotsForMembers,
  usedStaffSlotsOnCsc,
  type ClubLike,
} from './vereinLogic'

type AlertState = {
  mitglieder: number
  peakMitglieder?: number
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

function tabUnlocked(id: TabId, progress: number): boolean {
  const tab = TABS.find((t) => t.id === id)
  return progress >= (tab?.unlockAtMitglieder ?? 0)
}

export function computeTabAlerts(s: AlertState): Partial<Record<TabId, true>> {
  const now = s.now ?? Date.now()
  const out: Partial<Record<TabId, true>> = {}
  const progress = Math.max(s.mitglieder, s.peakMitglieder ?? 0)

  // Zentrale: kein Punkt – dort ist praktisch immer etwas klickbar.

  // Anbau: nur wenn mindestens ein Raum erntereif ist (kein Unlock-Hinweis)
  if (tabUnlocked('anbau', progress)) {
    const harvestReady = s.rooms.some(
      (r) => r.unlocked && r.progress >= RATES.manualHarvestMinProgress,
    )
    if (harvestReady) out.anbau = true
  }

  // Veredeln: Cure oder Ausgabe bereit
  if (tabUnlocked('ernte', progress)) {
    const busy = !!s.pipelineJob
    if ((s.cannabisVorrat >= 1 && !busy) || (s.trimmedBuffer >= 1 && !busy)) {
      out.ernte = true
    }
  }

  if (tabUnlocked('personal', progress)) {
    const scoutOk =
      s.shadyOwned.includes('manual_scout') || s.shadyOwned.includes('auto_scout')
    if (scoutOk) {
      const active =
        s.cscs.find((c) => c.id === s.activeCscId) ?? s.cscs[0]
      if (active) {
        const used = usedStaffSlotsOnCsc(s.npcs, active.id)
        const cap = staffSlotsForMembers(
          active.members,
          rosterSkillExtraSlots(s.shadyOwned),
        )
        const cdOk = (s.cooldowns.manualScout ?? 0) <= now
        if (used < cap && cdOk) out.personal = true
      }
    }
  }

  if (tabUnlocked('expansion', progress)) {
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
