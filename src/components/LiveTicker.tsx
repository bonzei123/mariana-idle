import { UI_COPY } from '../data/gameConfig'
import { useGameStore } from '../store/gameStore'

const TONE: Record<string, string> = {
  info: 'text-emerald-100/80',
  money: 'text-emerald-300',
  warn: 'text-lime-300',
  shady: 'text-amber-300',
  crisis: 'text-rose-300',
}

export function LiveTicker() {
  const log = useGameStore((s) => s.log)

  return (
    <aside className="card flex h-full min-h-[200px] flex-col overflow-hidden md:w-72 lg:w-80">
      <div className="border-b border-emerald-900/50 px-3 py-2">
        <div className="font-display text-sm font-bold text-emerald-100">{UI_COPY.tickerTitle}</div>
        <div className="text-[10px] text-emerald-500/60">Messenger-Look · Live</div>
      </div>
      <div className="scrollbar-thin flex-1 space-y-2 overflow-y-auto p-3">
        {log.map((entry) => (
          <div key={entry.id} className="ticker-bubble">
            <div className="mb-0.5 text-[9px] text-emerald-600">
              {new Date(entry.ts).toLocaleTimeString('de-DE')}
            </div>
            <div className={`text-xs leading-snug ${TONE[entry.tone] ?? TONE.info}`}>{entry.text}</div>
          </div>
        ))}
      </div>
    </aside>
  )
}
