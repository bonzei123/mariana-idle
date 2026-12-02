import { TABS, type TabId } from '../data/gameConfig'
import { useGameStore } from '../store/gameStore'
import {
  Briefcase,
  Building2,
  Leaf,
  Network,
  Package,
  Users,
} from 'lucide-react'

const ICONS: Record<TabId, typeof Leaf> = {
  vorstand: Briefcase,
  anbau: Leaf,
  ernte: Package,
  personal: Users,
  shady: Network,
  expansion: Building2,
}

export function Sidebar({ variant = 'side' }: { variant?: 'side' | 'bottom' }) {
  const activeTab = useGameStore((s) => s.activeTab)
  const setTab = useGameStore((s) => s.setTab)
  const mitglieder = useGameStore((s) => s.mitglieder)

  if (variant === 'bottom') {
    return (
      <nav className="grid grid-cols-6 gap-1">
        {TABS.map((tab) => {
          const locked = mitglieder < tab.unlockAtMitglieder
          const Icon = ICONS[tab.id]
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              disabled={locked}
              onClick={() => setTab(tab.id)}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-1 py-2 text-[9px] ${
                active
                  ? 'bg-emerald-900/60 text-emerald-100'
                  : locked
                    ? 'text-emerald-900'
                    : 'text-emerald-200/70'
              }`}
              title={
                locked
                  ? `Gesperrt · ab ${tab.unlockAtMitglieder} Mitglieder (aktuell ${mitglieder})`
                  : tab.label
              }
            >
              <Icon size={16} />
              <span className="font-display font-semibold max-w-full truncate leading-tight">
                {tab.short}
              </span>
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
        const locked = mitglieder < tab.unlockAtMitglieder
        const Icon = ICONS[tab.id]
        const active = activeTab === tab.id
        const missing = tab.unlockAtMitglieder - mitglieder
        return (
          <button
            key={tab.id}
            type="button"
            disabled={locked}
            onClick={() => setTab(tab.id)}
            className={`flex w-full flex-col gap-0.5 rounded-lg px-3 py-2 text-left text-sm transition ${
              active
                ? 'border border-emerald-700/60 bg-emerald-900/50 text-emerald-100'
                : locked
                  ? 'text-emerald-900'
                  : 'text-emerald-200/70 hover:bg-[#122019] hover:text-emerald-100'
            }`}
            title={
              locked
                ? `Gesperrt · ab ${tab.unlockAtMitglieder} Mitglieder (aktuell ${mitglieder})`
                : tab.label
            }
          >
            <span className="flex w-full items-center gap-2">
              <Icon size={16} className={`shrink-0 ${active ? 'text-emerald-400' : ''}`} />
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
