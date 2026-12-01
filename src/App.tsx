import { useEffect } from 'react'
import { Header } from './components/Header'
import { Sidebar } from './components/Sidebar'
import { LiveTicker } from './components/LiveTicker'
import { OfflineModal } from './components/OfflineModal'
import { CrisisModal } from './components/CrisisModal'
import { PrestigeModal } from './components/PrestigeModal'
import { VorstandTab } from './components/tabs/VorstandTab'
import { AnbauTab } from './components/tabs/AnbauTab'
import { ErnteTab } from './components/tabs/ErnteTab'
import { PersonalTab } from './components/tabs/PersonalTab'
import { ShadyTab } from './components/tabs/ShadyTab'
import { ExpansionTab } from './components/tabs/ExpansionTab'
import { TICK_MS } from './data/gameConfig'
import { useGameStore } from './store/gameStore'

export default function App() {
  const init = useGameStore((s) => s.init)
  const tick = useGameStore((s) => s.tick)
  const activeTab = useGameStore((s) => s.activeTab)

  useEffect(() => {
    init()
    const id = window.setInterval(() => tick(), TICK_MS)
    const onVis = () => {
      if (document.visibilityState === 'visible') tick()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [init, tick])

  return (
    <div className="app-shell flex h-[100svh] flex-col gap-2 p-2 md:gap-3 md:p-3">
      <Header />
      <div className="flex min-h-0 flex-1 flex-col gap-2 md:flex-row md:gap-3">
        <Sidebar />
        <main className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
          {activeTab === 'vorstand' && <VorstandTab />}
          {activeTab === 'anbau' && <AnbauTab />}
          {activeTab === 'ernte' && <ErnteTab />}
          {activeTab === 'personal' && <PersonalTab />}
          {activeTab === 'shady' && <ShadyTab />}
          {activeTab === 'expansion' && <ExpansionTab />}
        </main>
        <LiveTicker />
      </div>
      <OfflineModal />
      <CrisisModal />
      <PrestigeModal />
    </div>
  )
}
