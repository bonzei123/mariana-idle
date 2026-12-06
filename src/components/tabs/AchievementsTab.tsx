import {
  ACHIEVEMENTS,
  ACHIEVEMENT_CATEGORY_LABEL,
  type AchievementCategory,
} from '../../data/achievements'
import { MAX_MEMBERS_PER_CSC, MAX_VEREINE } from '../../data/gameConfig'
import { useGameStore } from '../../store/gameStore'
import { SectionTitle } from '../SectionTitle'

const CATEGORY_ORDER: AchievementCategory[] = [
  'lager',
  'privat',
  'vereine',
  'mitglieder',
  'pr',
  'misc',
  'hidden',
]

export function AchievementsTab() {
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements)
  const cscs = useGameStore((s) => s.cscs)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const unlockedIds = unlockedAchievements ?? []
  const unlockedCount = unlockedIds.length
  const categories = CATEGORY_ORDER.filter((cat) =>
    ACHIEVEMENTS.some((a) => a.category === cat),
  )
  const cap = MAX_VEREINE * MAX_MEMBERS_PER_CSC

  return (
    <div className="space-y-4">
      <div className="card border-amber-800/40 p-4">
        <SectionTitle
          as="h2"
          title={<span className="text-amber-100">Achievements</span>}
          help="Einmal freigeschaltet bleibt markiert. Max-Staffeln tragen Nils im Titel. Share-PNG nutzt den gespeicherten Stand."
          badge={
            <span className="rounded border border-amber-700/50 bg-amber-950/30 px-2 py-1 text-[10px] text-amber-300">
              {unlockedCount}/{ACHIEVEMENTS.length}
            </span>
          }
        />
        <p className="mt-2 text-[11px] text-emerald-200/60">
          Imperium {mitglieder.toLocaleString('de-DE')} / {cap.toLocaleString('de-DE')} Mitgl. ·{' '}
          {cscs.length}/{MAX_VEREINE} Vereine
        </p>
      </div>

      {categories.map((cat) => {
        const items = ACHIEVEMENTS.filter((a) => a.category === cat)
        const catDone = items.filter((a) => unlockedIds.includes(a.id)).length
        return (
          <div key={cat} className="card p-4">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-amber-200/90">
                {ACHIEVEMENT_CATEGORY_LABEL[cat]}
              </h3>
              <span className="text-[10px] text-amber-500/70">
                {catDone}/{items.length}
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {items.map((a) => {
                const unlocked = unlockedIds.includes(a.id)
                const hiddenLocked = a.hidden && !unlocked
                return (
                  <div
                    key={a.id}
                    className={`rounded border px-3 py-2 text-xs ${
                      unlocked
                        ? 'border-amber-700/50 bg-amber-950/20'
                        : 'border-emerald-900/40 bg-[#0a1210]'
                    }`}
                  >
                    <div className="font-display font-semibold">
                      {unlocked ? '🏆 ' : '· '}
                      {hiddenLocked ? '???' : a.title}
                    </div>
                    <p
                      className={
                        unlocked ? 'mt-1 text-amber-200/80' : 'mt-1 text-emerald-200/55'
                      }
                    >
                      {hiddenLocked
                        ? 'Geheim. Vielleicht hilft ein besonders „serviceorientierter“ Ausbau.'
                        : a.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
