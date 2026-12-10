import { UI_COPY, formatEuro, GOAL_PRIVAT } from '../data/gameConfig'
import { ACHIEVEMENTS } from '../data/achievements'
import { useGameStore } from '../store/gameStore'

export function VictoryModal() {
  const kind = useGameStore((s) => s.victoryModal)
  const close = useGameStore((s) => s.closeVictoryModal)
  const privat = useGameStore((s) => s.privatVermoegen)
  const unlocked = useGameStore((s) => s.unlockedAchievements)

  if (!kind) return null

  const isBillion = kind === 'billion'
  const title = isBillion ? UI_COPY.victoryTitle : UI_COPY.completionistTitle
  const body = isBillion ? UI_COPY.victoryBody : UI_COPY.completionistBody

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div
        className={`card w-full max-w-md border p-5 ${
          isBillion ? 'border-amber-700/60' : 'border-lime-700/50'
        }`}
      >
        <div
          className={`font-display text-[10px] uppercase tracking-[0.2em] ${
            isBillion ? 'text-amber-400/80' : 'text-lime-400/80'
          }`}
        >
          {isBillion ? 'Hauptziel' : 'Completionist'}
        </div>
        <h2
          className={`mt-1 font-display text-2xl font-bold ${
            isBillion ? 'text-amber-200' : 'text-lime-100'
          }`}
        >
          {title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-emerald-100/75">{body}</p>
        <ul className="mt-4 space-y-1 text-xs text-emerald-200/70">
          {isBillion ? (
            <>
              <li>
                Privatvermögen:{' '}
                <span className="font-semibold text-amber-300">{formatEuro(privat)}</span>
              </li>
              <li>Zielmarke: {formatEuro(GOAL_PRIVAT)}</li>
              <li className="text-emerald-500">
                Weiterspielen, prestigen oder alle Pokale jagen – wie du willst.
              </li>
            </>
          ) : (
            <>
              <li>
                Achievements:{' '}
                <span className="font-semibold text-lime-300">
                  {unlocked.length}/{ACHIEVEMENTS.length}
                </span>
              </li>
              <li>Privat: {formatEuro(privat)}</li>
              <li className="text-emerald-500">Alles abgehakt. Respekt an die Folien-Abteilung.</li>
            </>
          )}
        </ul>
        <button type="button" className="btn btn-gold mt-5 w-full" onClick={() => close()}>
          Weiter im Geflecht
        </button>
      </div>
    </div>
  )
}
