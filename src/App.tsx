import { useEffect, useState } from 'react'
import { Header } from './components/Header'
import { ClubSwitcher } from './components/ClubSwitcher'
import { Sidebar } from './components/Sidebar'
import { LiveTicker } from './components/LiveTicker'
import { OfflineModal } from './components/OfflineModal'
import { MonthlyReportModal } from './components/MonthlyReportModal'
import { CrisisModal } from './components/CrisisModal'
import { RivalEventModal } from './components/RivalEventModal'
import { PrestigeModal } from './components/PrestigeModal'
import { VictoryModal } from './components/VictoryModal'
import { ShareModal } from './components/ShareModal'
import { TutorialRail } from './components/TutorialRail'
import { Toast } from './components/Toast'
import { VorstandTab } from './components/tabs/VorstandTab'
import { AnbauTab } from './components/tabs/AnbauTab'
import { ErnteTab } from './components/tabs/ErnteTab'
import { PersonalTab } from './components/tabs/PersonalTab'
import { ShadyTab } from './components/tabs/ShadyTab'
import { ExpansionTab } from './components/tabs/ExpansionTab'
import { AchievementsTab } from './components/tabs/AchievementsTab'
import { TICK_MS } from './data/gameConfig'
import { useGameStore } from './store/gameStore'

export default function App() {
  const init = useGameStore((s) => s.init)
  const tick = useGameStore((s) => s.tick)
  const activeTab = useGameStore((s) => s.activeTab)
  const tickSpeed = useGameStore((s) => s.settings.tickSpeed)
  const reducedMotion = useGameStore((s) => s.settings.reducedMotion)
  const [tickerOpen, setTickerOpen] = useState(false)

  useEffect(() => {
    init()
  }, [init])

  const resumeCatchUp = useGameStore((s) => s.resumeCatchUp)

  useEffect(() => {
    const ms = Math.max(50, Math.floor(TICK_MS / tickSpeed))
    const id = window.setInterval(() => tick(), ms)
    // Android Chrome throttelt Hintergrund-Tabs stark – Catch-up beim Zurückkommen
    const onResume = () => {
      if (document.visibilityState === 'visible') resumeCatchUp()
    }
    document.addEventListener('visibilitychange', onResume)
    window.addEventListener('focus', onResume)
    window.addEventListener('pageshow', onResume)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onResume)
      window.removeEventListener('focus', onResume)
      window.removeEventListener('pageshow', onResume)
    }
  }, [tick, tickSpeed, resumeCatchUp])

  return (
    <div
      className={`app-shell flex min-h-[100svh] flex-col gap-2 p-2 pb-20 md:h-[100svh] md:gap-3 md:overflow-hidden md:p-3 md:pb-3 ${
        reducedMotion ? 'reduce-motion' : ''
      }`}
    >
      <Header />
      <TutorialRail />
      <ClubSwitcher />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 md:flex-row md:gap-3">
        <div className="hidden md:block md:shrink-0">
          <Sidebar variant="side" />
        </div>
        <main className="scrollbar-thin min-h-0 min-w-0 flex-1 overflow-y-auto">
          {activeTab === 'vorstand' && <VorstandTab />}
          {activeTab === 'anbau' && <AnbauTab />}
          {activeTab === 'ernte' && <ErnteTab />}
          {activeTab === 'personal' && <PersonalTab />}
          {activeTab === 'shady' && <ShadyTab />}
          {activeTab === 'expansion' && <ExpansionTab />}
          {activeTab === 'achievements' && <AchievementsTab />}
        </main>
        <div className="hidden min-h-0 shrink-0 lg:flex lg:w-72 xl:w-80">
          <LiveTicker />
        </div>
      </div>

      {/* Mobile: ticker toggle panel */}
      <div className="lg:hidden">
        <button
          type="button"
          className="btn btn-ghost w-full text-xs"
          onClick={() => setTickerOpen((v) => !v)}
        >
          {tickerOpen ? 'Ticker schließen' : 'Stammtisch & Konto-Log öffnen'}
        </button>
        {tickerOpen && (
          <div className="mt-2 max-h-56">
            <LiveTicker compact />
          </div>
        )}
      </div>

      {/* Mobile bottom nav */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-emerald-900/60 bg-[#070d0a]/95 p-2 backdrop-blur md:hidden">
        <Sidebar variant="bottom" />
      </div>

      <OfflineModal />
      <MonthlyReportModal />
      <CrisisModal />
      <RivalEventModal />
      <PrestigeModal />
      <VictoryModal />
      <ShareModal />
      <Toast />
    </div>
  )
}
