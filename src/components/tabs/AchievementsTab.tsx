import {
  ACHIEVEMENTS,
  ACHIEVEMENT_CATEGORY_LABEL,
  revealCategoryAchievements,
  type AchievementCategory,
} from '../../data/achievements'
import { LORE_CARDS } from '../../data/loreCards'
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
  const unlockedLore = useGameStore((s) => s.unlockedLore)
  const cscs = useGameStore((s) => s.cscs)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const unlockedIds = unlockedAchievements ?? []
  const loreIds = unlockedLore ?? []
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
          title={<span className="text-amber-100">Pokale</span>}
          help="Pro Sparte nur Erreichtes + das nächste Ziel als ???. Einmal freigeschaltet bleibt markiert. Geheim-Sparte: Combos, keine Doppelungen der normalen Staffeln."
          badge={
            <span className="rounded border border-amber-700/50 bg-amber-950/30 px-2 py-1 text-[10px] text-amber-300">
              Gesamt {unlockedCount}/{ACHIEVEMENTS.length}
            </span>
          }
        />
        <p className="mt-2 text-[11px] text-emerald-200/60">
          Imperium {mitglieder.toLocaleString('de-DE')} / {cap.toLocaleString('de-DE')} Mitgl. ·{' '}
          {cscs.length}/{MAX_VEREINE} Vereine
        </p>
      </div>

      <div className="card border-sky-900/40 p-4">
        <SectionTitle
          title={<span className="text-sky-200">Aktenordner</span>}
          help="Lore-Karten aus Stammtisch-Flavor, Meilensteinen und Pokalen. Bleibt über Prestige erhalten."
          badge={
            <span className="rounded border border-sky-800/50 bg-sky-950/30 px-2 py-1 text-[10px] text-sky-300">
              {loreIds.length}/{LORE_CARDS.length}
            </span>
          }
        />
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {LORE_CARDS.map((card) => {
            const open = loreIds.includes(card.id)
            return (
              <div
                key={card.id}
                className={`rounded border px-3 py-2 text-xs ${
                  open
                    ? 'border-sky-700/50 bg-sky-950/25'
                    : 'border-emerald-900/40 bg-[#0a1210]'
                }`}
              >
                <div className="font-display font-semibold text-emerald-100">
                  {open ? card.title : 'Akte versiegelt'}
                </div>
                <p className={`mt-1 ${open ? 'text-sky-100/80' : 'text-emerald-200/40'}`}>
                  {open ? card.body : 'Erst freispielen – Flavor, Meilenstein oder Pokal.'}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {categories.map((cat) => {
        const { shown, done, total } = revealCategoryAchievements(cat, unlockedIds)
        if (shown.length === 0) return null
        return (
          <div key={cat} className="card p-4">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-amber-200/90">
                {ACHIEVEMENT_CATEGORY_LABEL[cat]}
              </h3>
              <span className="font-display text-sm font-bold text-amber-300">
                {done}/{total}
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {shown.map(({ def: a, unlocked }) => (
                <div
                  key={a.id}
                  className={`rounded border px-3 py-2 text-xs ${
                    unlocked
                      ? 'border-amber-700/50 bg-amber-950/20'
                      : 'border-emerald-900/40 bg-[#0a1210]'
                  }`}
                >
                  <div className="font-display font-semibold">
                    {unlocked ? '🏆 ' : ''}
                    {unlocked ? a.title : '???'}
                  </div>
                  <p
                    className={
                      unlocked ? 'mt-1 text-amber-200/80' : 'mt-1 text-emerald-200/45'
                    }
                  >
                    {unlocked
                      ? a.description
                      : cat === 'hidden'
                        ? 'Geheim. Combo – nicht die normale Staffel.'
                        : 'Noch gesperrt. Weiter spielen.'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
