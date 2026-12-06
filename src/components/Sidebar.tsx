import { useEffect, useMemo, useState } from 'react'
import { TABS, type TabId } from '../data/gameConfig'
import { useGameStore } from '../store/gameStore'
import { computeTabAlerts } from '../store/tabAlerts'
import {
  Briefcase,
  Building2,
  Leaf,
  Network,
  Package,
  Trophy,
  Users,
} from 'lucide-react'

const ICONS: Record<TabId, typeof Leaf> = {
  vorstand: Briefcase,
  anbau: Leaf,
  ernte: Package,
  personal: Users,
  shady: Network,
  expansion: Building2,
  achievements: Trophy,
}

function useTabAlerts() {
  const mitglieder = useGameStore((s) => s.mitglieder)
  const peakMitglieder = useGameStore((s) => s.peakMitglieder)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const cannabisVorrat = useGameStore((s) => s.cannabisVorrat)
  const trimmedBuffer = useGameStore((s) => s.trimmedBuffer)
  const cooldowns = useGameStore((s) => s.cooldowns)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const rooms = useGameStore((s) => s.rooms)
  const cscs = useGameStore((s) => s.cscs)
  const npcs = useGameStore((s) => s.npcs)
  const activeCscId = useGameStore((s) => s.activeCscId)
  const pipelineJob = useGameStore((s) => s.pipelineJob)
  const [, setTick] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 400)
    return () => clearInterval(id)
  }, [])

  return useMemo(
    () =>
      computeTabAlerts({
        mitglieder,
        peakMitglieder,
        vereinKasse,
        privatVermoegen,
        cannabisVorrat,
        trimmedBuffer,
        cooldowns,
        shadyOwned,
        rooms,
        cscs,
        npcs,
        activeCscId,
        pipelineJob,
        now: Date.now(),
      }),
    [
      mitglieder,
      peakMitglieder,
      vereinKasse,
      privatVermoegen,
      cannabisVorrat,
      trimmedBuffer,
      cooldowns,
      shadyOwned,
      rooms,
      cscs,
      npcs,
      activeCscId,
      pipelineJob,
    ],
  )
}

function AlertDot({ show }: { show: boolean }) {
  if (!show) return null
  return (
    <span
      className="tab-alert-dot absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-lime-300"
      aria-hidden
    />
  )
}

export function Sidebar({ variant = 'side' }: { variant?: 'side' | 'bottom' }) {
  const activeTab = useGameStore((s) => s.activeTab)
  const setTab = useGameStore((s) => s.setTab)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const peakMitglieder = useGameStore((s) => s.peakMitglieder)
  const progress = Math.max(mitglieder, peakMitglieder ?? 0)
  const alerts = useTabAlerts()

  if (variant === 'bottom') {
    return (
      <nav className="grid grid-cols-7 gap-0.5">
        {TABS.map((tab) => {
          const locked = progress < tab.unlockAtMitglieder
          const Icon = ICONS[tab.id]
          const active = activeTab === tab.id
          const missing = tab.unlockAtMitglieder - progress
          const alert = !locked && !active && !!alerts[tab.id]
          return (
            <button
              key={tab.id}
              type="button"
              disabled={locked}
              onClick={() => setTab(tab.id)}
              className={`relative flex min-w-0 flex-col items-center gap-0.5 rounded-lg px-0.5 py-1.5 text-[9px] leading-tight ${
                active
                  ? 'bg-emerald-900/60 text-emerald-100'
                  : locked
                    ? 'text-emerald-900'
                    : 'text-emerald-200/70'
              }`}
              title={
                locked
                  ? `Gesperrt · ab ${tab.unlockAtMitglieder} Mitglieder (fehlt ${missing})`
                  : alert
                    ? `${tab.label} · Aktion bereit`
                    : tab.label
              }
            >
              <span className="relative">
                <Icon size={16} />
                <AlertDot show={alert} />
              </span>
              <span className="font-display max-w-full truncate font-semibold">
                {tab.short}
              </span>
              {locked && tab.unlockAtMitglieder > 0 && (
                <span className="max-w-full truncate text-[7px] text-emerald-800">
                  −{missing}
                </span>
              )}
            </button>
          )
        })}
      </nav>
    )
  }

  return (
    <nav className="card flex w-48 flex-col gap-1 p-3 xl:w-52">
      <div className="mb-1 px-2 font-display text-[10px] uppercase tracking-[0.2em] text-emerald-500/70">
        Abteilungen
      </div>
      {TABS.map((tab) => {
        const locked = progress < tab.unlockAtMitglieder
        const Icon = ICONS[tab.id]
        const active = activeTab === tab.id
        const missing = tab.unlockAtMitglieder - progress
        const alert = !locked && !active && !!alerts[tab.id]
        return (
          <button
            key={tab.id}
            type="button"
            disabled={locked}
            onClick={() => setTab(tab.id)}
            className={`relative flex w-full flex-col gap-0.5 rounded-lg px-3 py-2 text-left text-sm transition ${
              active
                ? 'border border-emerald-700/60 bg-emerald-900/50 text-emerald-100'
                : locked
                  ? 'text-emerald-900'
                  : 'text-emerald-200/70 hover:bg-[#122019] hover:text-emerald-100'
            }`}
            title={
              locked
                ? `Gesperrt · ab ${tab.unlockAtMitglieder} Mitglieder (Peak ${progress})`
                : alert
                  ? `${tab.label} · Aktion bereit`
                  : tab.label
            }
          >
            <span className="flex w-full items-center gap-2">
              <span className="relative shrink-0">
                <Icon size={16} className={active ? 'text-emerald-400' : ''} />
                <AlertDot show={alert} />
              </span>
              <span className="font-display font-semibold leading-tight">{tab.short}</span>
            </span>
            {locked && (
              <span className="pl-6 text-[9px] leading-tight text-emerald-800">
                ab {tab.unlockAtMitglieder}+ · fehlt {missing}
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
