import { useCallback, useEffect, useRef, useState } from 'react'
import { ACHIEVEMENTS, type AchievementSnapshot } from '../../data/achievements'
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
import { ParticleLeaf, ResinousBud, VereinStamp } from '../CannabisIcons'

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
  const shadyLevel = useGameStore((s) => s.shadyLevel)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const cannabisVorrat = useGameStore((s) => s.cannabisVorrat)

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
  const achievementState: AchievementSnapshot = {
    mitglieder,
    privatVermoegen,
    verdacht,
    vertrauen,
    shadyLevel,
    cscCount: cscs.length,
    cannabisVorrat,
    prBarometer,
    shadyOwned,
  }
  const unlockedAchievementIds = ACHIEVEMENTS.filter((a) => a.check(achievementState)).map((a) => a.id)
  const unlockedCount = unlockedAchievementIds.length

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">
          {UI_COPY.vereinName} · Zentrale
        </h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Mitglieder-Akquise tippen – landet zufällig bei einem CSC. Skillpfad{' '}
          <span className="text-orange-300">Akquise</span> bufft CD/Token/5er-Krit; später feuert
          illegale Werbung denselben Akquise-Trigger automatisch (mit Beitrittsgeld).
        </p>
        <p className="mt-2 text-xs text-sky-200/70">
          Vertrauen: Video-Stammtisch + PR unten · Ausgabe an Mitglieder decken · Auto-Stammtisch /
          linientreue Vorstände im Skilltree. Achievements: ganz unten auf diesem Tab.
        </p>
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
        <h3 className="font-display font-bold text-violet-100">Video-Stammtisch</h3>
        <p className="mt-1 text-xs text-emerald-200/60">
          Schneller Vertrauen-Tick (+{RATES.clickVertrauenGain}
          {shadyOwned.includes('auto_stammtisch') || shadyOwned.includes('rhetorik')
            ? '+ Skills'
            : ''}
          ). Deckt den laufenden Zerfall, wenn die Abgabe knapp ist. Aktuell{' '}
          {vertrauen.toFixed(0)} %.
        </p>
        <button
          type="button"
          className="btn btn-primary mt-3 w-full text-xs disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          disabled={stammtischCd > 0}
          onClick={() => clickStammtisch()}
        >
          {stammtischCd > 0
            ? `Nächster Call in ${(stammtischCd / 1000).toFixed(1)}s`
            : `Stammtisch starten (+${RATES.clickVertrauenGain} Vertr.)`}
        </button>
        {stammtischCd > 0 && (
          <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-violet-950">
            <div
              className="h-full bg-violet-400/70 transition-all"
              style={{ width: `${(1 - stammtischFrac) * 100}%` }}
            />
          </div>
        )}
      </div>

      <PrPressCard
        prBarometer={prBarometer}
        verdacht={verdacht}
        vereinKasse={vereinKasse}
        privatVermoegen={privatVermoegen}
        shadyOwned={shadyOwned}
        prCooldownUntil={cooldowns.pr ?? 0}
        onPress={() => doPrPress()}
      />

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
        <h3 className="font-display font-bold text-emerald-100">Meilensteine</h3>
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-bold text-amber-100">Achievements</h3>
          <span className="rounded border border-amber-700/50 bg-amber-950/30 px-2 py-1 text-[10px] text-amber-300">
            {unlockedCount}/{ACHIEVEMENTS.length} freigeschaltet
          </span>
        </div>
        <p className="mt-1 text-xs text-emerald-200/55">
          Hier im Tab <span className="text-emerald-200/80">Gesamtverein / Zentrale</span> — sichtbare
          + versteckte Insider-Ziele. Auch auf dem Share-PNG.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {ACHIEVEMENTS.map((a) => {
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
                <p className={unlocked ? 'mt-1 text-amber-200/80' : 'mt-1 text-emerald-200/55'}>
                  {hiddenLocked ? 'Geheim. Vielleicht hilft ein besonders „serviceorientierter“ Ausbau.' : a.description}
                </p>
                {unlocked && a.id === 'warteliste_satire' && (
                  <p className="mt-1 text-[10px] text-amber-300/80">
                    Reveal: Aufnahmestopp-Premium — kassieren und trotzdem „keine Plätze“.
                  </p>
                )}
                {unlocked && a.id === 'token_sermon' && (
                  <p className="mt-1 text-[10px] text-amber-300/80">
                    Reveal: Token-Predigt Any% — viel PR, null Auszahlbarkeit.
                  </p>
                )}
                {unlocked && a.id === 'mute_meta' && (
                  <p className="mt-1 text-[10px] text-amber-300/80">
                    Reveal: Mute-Button Governance — KI redet, Anwalt schweigt.
                  </p>
                )}
                {unlocked && a.id === 'adac_180' && (
                  <p className="mt-1 text-[10px] text-amber-300/80">
                    Reveal: GrünPannenhilfe 180/180 — ADAC für Cannabis im Vollausbau.
                  </p>
                )}
            </div>
            )
          })}
        </div>
        <div className="mt-2 text-[10px] text-emerald-600">
          Insider-Status: {cscs.length}/{MAX_VEREINE} Vereine.
        </div>
      </div>
    </div>
  )
}

function PrPressCard({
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
  const baroGain = Math.round(PR_RATES.barometerPerPress * (hotline ? 1.15 : 1))
  const cdLeft = Math.max(0, prCooldownUntil - now)
  const cdFrac = cdLeft / PR_RATES.cooldownMs
  const canPay = vereinKasse >= cost || privatVermoegen >= cost
  const shieldOn = prBarometer >= PR_RATES.shieldAt
  const baroPct = Math.min(100, (prBarometer / PR_RATES.barometerMax) * 100)
  const shieldPct = (PR_RATES.shieldAt / PR_RATES.barometerMax) * 100
  const payHint = vereinKasse >= cost ? 'Vereinskasse' : 'Privat'
  const busy = cdLeft > 0
  const disabled = busy || !canPay

  return (
    <div className="card border-sky-900/40 p-4">
      <h3 className="font-display font-bold text-sky-100">Öffentlichkeitsarbeit · PR</h3>
      <p className="mt-1 text-xs text-emerald-200/60">
        Eine Pressemitteilung kostet Geld und senkt sofort den StA-Verdacht. Nebenbei füllt sie das{' '}
        <span className="text-sky-200/90">PR-Barometer</span> — ein Image-Polster. Ab{' '}
        {PR_RATES.shieldAt} läuft Idle-Verdacht langsamer (×{PR_RATES.shieldVerdachtMult}). Das
        Barometer zerfällt jeden Spielmonat um ~{PR_RATES.barometerDecayPerMonth}.
      </p>

      <div className="mt-3 rounded-lg border border-sky-900/50 bg-[#071018]/p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
          <span className="font-display font-semibold text-sky-100">
            PR-Barometer {prBarometer.toFixed(0)}/{PR_RATES.barometerMax}
          </span>
          <span className={shieldOn ? 'text-sky-300' : 'text-emerald-500/70'}>
            {shieldOn
              ? `Schild aktiv · Idle-Verdacht ×${PR_RATES.shieldVerdachtMult}`
              : `Schild ab ${PR_RATES.shieldAt} · noch ${(PR_RATES.shieldAt - prBarometer).toFixed(0)}`}
          </span>
        </div>
        <div className="relative mt-2 h-2.5 overflow-hidden rounded-full bg-sky-950">
          <div
            className={`h-full transition-all ${shieldOn ? 'bg-sky-400/80' : 'bg-sky-600/70'}`}
            style={{ width: `${baroPct}%` }}
          />
          <div
            className="absolute top-0 h-full w-px bg-amber-300/80"
            style={{ left: `${shieldPct}%` }}
            title={`Schild ab ${PR_RATES.shieldAt}`}
          />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-emerald-600">
          <span>0</span>
          <span className="text-amber-200/70">Schild {PR_RATES.shieldAt}</span>
          <span>{PR_RATES.barometerMax}</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-emerald-300/75">
        <span>Aktuell Verdacht {verdacht.toFixed(0)} %</span>
        <span>
          Pro Klick: Verdacht −{cut} · Vertrauen +{trust} · Barometer +{baroGain}
        </span>
        {hotline && <span className="text-sky-300/80">Rundmail-Hotline aktiv</span>}
      </div>

      <button
        type="button"
        className="btn btn-primary mt-3 w-full text-xs disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        disabled={disabled}
        onClick={onPress}
      >
        {busy
          ? `Presse-Team … ${(cdLeft / 1000).toFixed(1)}s`
          : !canPay
            ? `Zu teuer · ${formatEuro(cost)}`
            : `Pressemitteilung · ${formatEuro(cost)} (${payHint})`}
      </button>
      {busy && (
        <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-sky-950">
          <div
            className="h-full bg-sky-400/70 transition-all"
            style={{ width: `${(1 - cdFrac) * 100}%` }}
          />
        </div>
      )}
      <p className="mt-2 text-[10px] text-emerald-600">
        Cooldown {(PR_RATES.cooldownMs / 1000).toFixed(0)}s · zahlt zuerst aus der Vereinskasse,
        sonst Privat.
      </p>
    </div>
  )
}
