import { TUTORIAL_TIPS } from '../data/systemsConfig'
import { useGameStore } from '../store/gameStore'

export function TutorialRail() {
  const cscs = useGameStore((s) => s.cscs)
  const dismissed = useGameStore((s) => s.tutorialDismissed)
  const dismiss = useGameStore((s) => s.dismissTutorialTip)

  // Bis zum 2. CSC: nächster unerledigter Tipp
  if (cscs.length >= 2) return null
  const next = TUTORIAL_TIPS.find((t) => !dismissed.includes(t.id))
  if (!next) return null

  const step = TUTORIAL_TIPS.findIndex((t) => t.id === next.id) + 1

  return (
    <div className="card shrink-0 border-sky-800/45 bg-sky-950/25 p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-widest text-sky-400">
            Einstieg {step}/{TUTORIAL_TIPS.length} · bis CSC #2
          </div>
          <p className="mt-1 text-sm leading-snug text-emerald-100/85">{next.text}</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost shrink-0 px-2 py-1 text-[10px]"
          onClick={() => dismiss(next.id)}
        >
          Verstanden
        </button>
      </div>
    </div>
  )
}
