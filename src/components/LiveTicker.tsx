import { UI_COPY } from '../data/gameConfig'
import { useGameStore } from '../store/gameStore'

const TONE: Record<string, string> = {
  info: 'text-emerald-100/80',
  money: 'text-emerald-300',
  warn: 'text-lime-300',
  shady: 'text-amber-300',
  crisis: 'text-rose-300',
}

export function LiveTicker({ compact = false }: { compact?: boolean }) {
  const log = useGameStore((s) => s.log)

  return (
    <aside
      className={`card flex w-full flex-col overflow-hidden ${
        compact ? 'h-56' : 'h-full min-h-0'
      }`}
    >
      <div className="shrink-0 border-b border-emerald-900/50 px-3 py-2">
        <div className="font-display text-sm font-bold text-emerald-100">{UI_COPY.tickerTitle}</div>
        <div className="text-[10px] text-emerald-500/60">Messenger-Look · Live</div>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {log.length === 0 ? (
          <div className="flex h-full min-h-[6rem] items-center justify-center px-2 text-center text-xs text-emerald-600/70">
            Noch still im Channel. Beiträge, Ernten und Krisen erscheinen hier.
          </div>
        ) : (
          log.map((entry) => (
            <div key={entry.id} className="ticker-bubble">
              <div className="mb-0.5 text-[9px] text-emerald-600">
                {new Date(entry.ts).toLocaleTimeString('de-DE')}
              </div>
              <div className={`text-xs leading-snug ${TONE[entry.tone] ?? TONE.info}`}>
                {entry.text}
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  )
}
