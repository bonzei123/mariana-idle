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

export function Sidebar() {
  const activeTab = useGameStore((s) => s.activeTab)
  const setTab = useGameStore((s) => s.setTab)
  const mitglieder = useGameStore((s) => s.mitglieder)

  return (
    <nav className="card flex flex-row gap-1 overflow-x-auto p-2 md:w-52 md:flex-col md:overflow-visible md:p-3">
      <div className="mb-1 hidden px-2 font-display text-[10px] uppercase tracking-[0.2em] text-emerald-500/70 md:block">
        Abteilungen
      </div>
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
            className={`flex min-w-[7.5rem] items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition md:min-w-0 ${
              active
                ? 'bg-emerald-900/50 text-emerald-100 border border-emerald-700/60'
                : locked
                  ? 'text-emerald-900'
                  : 'text-emerald-200/70 hover:bg-[#122019] hover:text-emerald-100'
            }`}
            title={locked ? `Ab ${tab.unlockAtMitglieder} Mitglieder` : tab.label}
          >
            <Icon size={16} className={active ? 'text-emerald-400' : ''} />
            <span className="font-display font-semibold truncate">{tab.label}</span>
            {locked && (
              <span className="ml-auto hidden text-[9px] text-emerald-800 md:inline">
                {tab.unlockAtMitglieder}+
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
