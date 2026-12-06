import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_CATEGORY_LABEL,
  type AchievementCategory,
} from '../../data/achievements'
import {
  CLICK_ACTIONS,
  MAX_VEREINE,
  MILESTONES,
  RATES,
  TABS,
  UI_COPY,
  akquiseCooldownMult,
  akquiseFiveChance,
  akquiseTokenMult,
  formatEuro,
} from '../../data/gameConfig'
import { PR_RATES } from '../../data/systemsConfig'
import { useGameStore } from '../../store/gameStore'
import { totalEmpireMembers } from '../../store/vereinLogic'
import { ActionPad, PrIcon, StammtischIcon } from '../ActionPad'
import { ParticleLeaf, ResinousBud, VereinStamp } from '../CannabisIcons'
import { SectionTitle } from '../SectionTitle'

interface Particle {
  id: number
  x: number
  y: number
  dx: number
  dy: number
}

let particleSeq = 1

export function VorstandTab() {
  const clickWerbung = useGameStore((s) => s.clickWerbung)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const strukturPunkte = useGameStore((s) => s.strukturPunkte)
  const floating = useGameStore((s) => s.floating)
  const clearFloating = useGameStore((s) => s.clearFloating)
  const clickPulse = useGameStore((s) => s.clickPulse)
  const cooldowns = useGameStore((s) => s.cooldowns)
  const cscs = useGameStore((s) => s.cscs)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const log = useGameStore((s) => s.log)
  const doPrPress = useGameStore((s) => s.doPrPress)
  const clickStammtisch = useGameStore((s) => s.clickStammtisch)
  const prBarometer = useGameStore((s) => s.prBarometer)
  const verdacht = useGameStore((s) => s.verdacht)
  const vertrauen = useGameStore((s) => s.vertrauen)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements)

  const [pressed, setPressed] = useState(false)
  const [particles, setParticles] = useState<Particle[]>([])
  const areaRef = useRef<HTMLDivElement>(null)
  const [, setTick] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 200)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (floating.length === 0) return
    const timers = floating.map((f) =>
      window.setTimeout(() => clearFloating(f.id), 1600),
    )
    return () => timers.forEach((t) => clearTimeout(t))
  }, [floating, clearFloating])

  const spawnParticles = useCallback((cx: number, cy: number) => {
    const batch: Particle[] = Array.from({ length: 10 }, () => ({
      id: particleSeq++,
      x: cx + (Math.random() - 0.5) * 8,
      y: cy + (Math.random() - 0.5) * 6,
      dx: (Math.random() - 0.5) * 100,
      dy: -30 - Math.random() * 70,
    }))
    setParticles((p) => [...p, ...batch])
    window.setTimeout(() => {
      setParticles((p) => p.filter((x) => !batch.find((b) => b.id === x.id)))
    }, 1200)
  }, [])

  const onBudClick = (e: React.MouseEvent) => {
    const rect = areaRef.current?.getBoundingClientRect()
    const x = rect ? ((e.clientX - rect.left) / rect.width) * 100 : 50
    const y = rect ? ((e.clientY - rect.top) / rect.height) * 100 : 50
    setPressed(true)
    window.setTimeout(() => setPressed(false), 120)
    spawnParticles(x, y)
    clickWerbung(x, y)
  }

  const now = Date.now()
  const cdLeft = Math.max(0, (cooldowns.werbung ?? 0) - now)
  const cdTotal = CLICK_ACTIONS.werbung.cooldownMs * akquiseCooldownMult(shadyOwned)
  const cdFrac = cdLeft / cdTotal
  const stammtischCd = Math.max(0, (cooldowns.stammtisch ?? 0) - now)
  const stammtischFrac = stammtischCd / CLICK_ACTIONS.stammtisch.cooldownMs
  const lastAkquise = log.find(
    (l) => l.text.startsWith('Akquise:') || l.text.startsWith('5er-Akquise'),
  )
  const empire = totalEmpireMembers(cscs)
  const fivePct = Math.round(akquiseFiveChance(shadyOwned) * 100)
  const tokenMult = akquiseTokenMult(shadyOwned)
  const hasIllegal = shadyOwned.includes('aq_illegal')
  const unlockedAchievementIds = unlockedAchievements ?? []
  const unlockedCount = unlockedAchievementIds.length
  const categories = (
    ['lager', 'privat', 'vereine', 'mitglieder', 'pr', 'misc', 'hidden'] as AchievementCategory[]
  ).filter((cat) => ACHIEVEMENTS.some((a) => a.category === cat))

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <SectionTitle
          as="h2"
          className="text-lg text-emerald-100"
          title={`${UI_COPY.vereinName} · Zentrale`}
          help="Mitglieder-Akquise tippen – landet zufällig bei einem CSC. Skillpfad Akquise bufft CD/Token/5er-Krit; später feuert illegale Werbung denselben Trigger automatisch. Vertrauen: Stammtisch + PR. Achievements ganz unten."
        />
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-emerald-400/80">
          <span>Imperium: {empire.toLocaleString('de-DE')} Mitgl.</span>
          <span>{cscs.length} CSC(s)</span>
          <span>Struktur-Punkte: {strukturPunkte}</span>
          <span>CD ×{akquiseCooldownMult(shadyOwned).toFixed(2)}</span>
          <span>Token ×{tokenMult.toFixed(2)}</span>
          {fivePct > 0 && <span className="text-amber-300">5er {fivePct}%</span>}
          {hasIllegal && <span className="text-rose-300">Auto-Akquise an</span>}
          {shadyOwned.includes('auto_stammtisch') && <span>Auto-Stammtisch an</span>}
          {shadyOwned.includes('auto_satzung') && <span>Notar-Bot an</span>}
        </div>
      </div>

      <div
        ref={areaRef}
        className="card relative flex min-h-[280px] flex-col items-center justify-center overflow-hidden p-6"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(16,185,129,0.12),transparent_55%)]" />
        <button
          type="button"
          onClick={onBudClick}
          disabled={cdLeft > 0}
          className={`relative z-10 cursor-pointer border-0 bg-transparent disabled:cursor-wait disabled:opacity-60 ${pressed ? 'bud-click' : 'bud-pulse'}`}
          aria-label="Mitglieder werben"
        >
          <ResinousBud size={148} key={clickPulse} />
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
            <VereinStamp size={56} />
          </div>
        </button>
        <p className="relative z-10 mt-8 font-display text-sm font-semibold text-emerald-300">
          {cdLeft > 0
            ? `Nächste Akquise in ${(cdLeft / 1000).toFixed(1)}s`
            : 'Tippe die Knospe · Zufalls-CSC'}
        </p>
        {cdLeft > 0 && (
          <div className="relative z-10 mt-2 h-1.5 w-40 overflow-hidden rounded-full bg-emerald-950">
            <div
              className="h-full bg-emerald-500/70 transition-all"
              style={{ width: `${(1 - cdFrac) * 100}%` }}
            />
          </div>
        )}
        {lastAkquise && (
          <p className="relative z-10 mt-3 max-w-sm text-center text-[11px] text-emerald-200/55">
            Zuletzt: {lastAkquise.text}
          </p>
        )}

        {particles.map((p) => (
          <div
            key={p.id}
            className="pointer-events-none absolute z-20"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              ['--fx-dx' as string]: `${p.dx}px`,
              ['--fx-dy' as string]: `${p.dy}px`,
              animation: 'leaf-burst 1.1s ease-out forwards',
            }}
          >
            <ParticleLeaf size={12 + (p.id % 8)} />
          </div>
        ))}

        {floating.map((f) => (
          <div
            key={f.id}
            className="pointer-events-none absolute z-30 font-display text-sm font-bold"
            style={{
              left: `${f.x}%`,
              top: `${f.y}%`,
              color: f.color,
              animation: 'float-up 1.4s ease-out forwards',
            }}
          >
            {f.text}
          </div>
        ))}
      </div>

      <div className="card border-violet-900/40 p-4">
        <SectionTitle
          title={<span className="text-violet-100">Büro-Aktionen</span>}
          help={`Stammtisch: +${RATES.clickVertrauenGain} Vertrauen. PR: senkt StA, füllt Barometer (Schild ab ${PR_RATES.shieldAt}). Barometer sinkt langsam; Vertrauen, Anwalt und Skills (Hotline/Schild) füllen passiv nach.`}
        />
        <div className="mt-3 flex flex-wrap gap-3 sm:flex-nowrap">
          <ActionPad
            tone="stammtisch"
            title={
              stammtischCd > 0
                ? `${(stammtischCd / 1000).toFixed(1)}s`
                : `Stammtisch +${RATES.clickVertrauenGain}`
            }
            subtitle={`Vertrauen ${vertrauen.toFixed(0)} % · Call ${(CLICK_ACTIONS.stammtisch.cooldownMs / 1000).toFixed(0)}s CD`}
            icon={<StammtischIcon size={26} />}
            ready={stammtischCd <= 0}
            disabled={stammtischCd > 0}
            cooldownFrac={stammtischFrac}
            onClick={() => clickStammtisch()}
          />
          <PrActionPad
            prBarometer={prBarometer}
            verdacht={verdacht}
            vereinKasse={vereinKasse}
            privatVermoegen={privatVermoegen}
            shadyOwned={shadyOwned}
            prCooldownUntil={cooldowns.pr ?? 0}
            onPress={() => doPrPress()}
          />
        </div>
        <PrBarometerStrip prBarometer={prBarometer} />
      </div>

      <div className="card p-4">
        <h3 className="font-display font-bold text-emerald-100">CSCs im Imperium</h3>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {cscs.map((c) => (
            <div key={c.id} className="rounded border border-emerald-900/40 bg-[#0a1210] px-3 py-2 text-xs">
              <div className="font-display font-semibold text-emerald-100">{c.name}</div>
              <div className="text-emerald-500">
                {c.members.toLocaleString('de-DE')} Mitgl. ·{' '}
                {c.manager === 'player'
                  ? 'du'
                  : c.manager === 'loyal'
                    ? 'Vorstand'
                    : c.manager === 'ki'
                      ? 'KI'
                      : 'ohne Leitung'}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-4">
        <SectionTitle
          title="Meilensteine"
          help="Permanente Buffs ab bestimmten Mitgliedszahlen. Freischaltungen für Tabs stehen darunter."
        />
        <div className="mt-2 space-y-1 text-xs">
          {MILESTONES.map((m) => (
            <div key={m.id} className="flex justify-between gap-2 text-emerald-200/60">
              <span>
                {mitglieder >= m.atMitglieder ? '✓' : '·'} {m.label}
              </span>
              <span className="shrink-0 text-emerald-600">{m.atMitglieder}+</span>
            </div>
          ))}
        </div>
        <div className="mt-3 text-[10px] text-emerald-600">
          Freischaltungen:{' '}
          {TABS.filter((t) => mitglieder >= t.unlockAtMitglieder)
            .map((t) => t.label)
            .join(' · ')}
        </div>
      </div>

      <div className="card border-amber-800/40 p-4" id="achievements">
        <SectionTitle
          title={<span className="text-amber-100">Achievements</span>}
          help="Einmal freigeschaltet bleibt markiert – auch wenn Lager/PR später wieder sinken. Staffeln für Lager, Privatvermögen und Vereine. Share-PNG nutzt den gespeicherten Stand."
          badge={
            <span className="rounded border border-amber-700/50 bg-amber-950/30 px-2 py-1 text-[10px] text-amber-300">
              {unlockedCount}/{ACHIEVEMENTS.length} freigeschaltet
            </span>
          }
        />
        <div className="mt-3 space-y-4">
          {categories.map((cat) => {
            const items = ACHIEVEMENTS.filter((a) => a.category === cat)
            const catDone = items.filter((a) => unlockedAchievementIds.includes(a.id)).length
            return (
              <div key={cat}>
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-amber-200/90">
                    {ACHIEVEMENT_CATEGORY_LABEL[cat]}
                  </h4>
                  <span className="text-[10px] text-amber-500/70">
                    {catDone}/{items.length}
                  </span>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {items.map((a) => {
                    const unlocked = unlockedAchievementIds.includes(a.id)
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
        <div className="mt-2 text-[10px] text-emerald-600">
          Einmal erreicht = bleibt · {cscs.length}/{MAX_VEREINE} Vereine.
        </div>
      </div>
    </div>
  )
}

function PrActionPad({
  prBarometer,
  verdacht,
  vereinKasse,
  privatVermoegen,
  shadyOwned,
  prCooldownUntil,
  onPress,
}: {
  prBarometer: number
  verdacht: number
  vereinKasse: number
  privatVermoegen: number
  shadyOwned: string[]
  prCooldownUntil: number
  onPress: () => void
}) {
  const now = Date.now()
  const hotline = shadyOwned.includes('pr_hotline')
  const cost = Math.floor(PR_RATES.cost * (hotline ? 0.7 : 1))
  const cut = Math.round(PR_RATES.verdachtReduction * (hotline ? 1.25 : 1))
  const trust = PR_RATES.trustGain + (hotline ? 1 : 0)
  const cdLeft = Math.max(0, prCooldownUntil - now)
  const cdFrac = cdLeft / PR_RATES.cooldownMs
  const canPay = vereinKasse >= cost || privatVermoegen >= cost
  const busy = cdLeft > 0

  return (
    <ActionPad
      tone="pr"
      title={
        busy
          ? `${(cdLeft / 1000).toFixed(1)}s`
          : !canPay
            ? `PR ${formatEuro(cost)}`
            : `PR −${cut} StA`
      }
      subtitle={
        busy
          ? 'Presse-Team tippt…'
          : !canPay
            ? 'Kasse/Privat zu knapp'
            : `${formatEuro(cost)} · Vertr. +${trust} · StA ${verdacht.toFixed(0)}% · Baro ${prBarometer.toFixed(0)}`
      }
      icon={<PrIcon size={26} />}
      ready={!busy && canPay}
      disabled={busy || !canPay}
      cooldownFrac={cdFrac}
      onClick={onPress}
    />
  )
}

function PrBarometerStrip({ prBarometer }: { prBarometer: number }) {
  const shieldOn = prBarometer >= PR_RATES.shieldAt
  const baroPct = Math.min(100, (prBarometer / PR_RATES.barometerMax) * 100)
  const shieldPct = (PR_RATES.shieldAt / PR_RATES.barometerMax) * 100
  return (
    <div className="mt-3 rounded-lg border border-sky-900/40 bg-[#071018]/px-3 py-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-[10px]">
        <span className="text-sky-100/90">
          PR-Barometer {prBarometer.toFixed(0)}/{PR_RATES.barometerMax}
        </span>
        <span className={shieldOn ? 'text-sky-300' : 'text-emerald-600'}>
          {shieldOn
            ? `Schild · Idle-StA ×${PR_RATES.shieldVerdachtMult}`
            : `Schild ab ${PR_RATES.shieldAt}`}
        </span>
      </div>
      <p className="mt-1 text-[9px] text-sky-200/55">
        Sinkt langsam · passiv: Vertrauen
        {PR_RATES.passiveFromTrustAt}+ / Anwalt / Skills Hotline·Schild
      </p>
      <div className="relative mt-1.5 h-1.5 overflow-hidden rounded-full bg-sky-950">
        <div
          className={`h-full ${shieldOn ? 'bg-sky-400/80' : 'bg-sky-600/70'}`}
          style={{ width: `${baroPct}%` }}
        />
        <div
          className="absolute top-0 h-full w-px bg-amber-300/80"
          style={{ left: `${shieldPct}%` }}
        />
      </div>
    </div>
  )
}
