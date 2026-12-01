import { useCallback, useEffect, useRef, useState } from 'react'
import { CLICK_ACTIONS, MILESTONES, TABS } from '../../data/gameConfig'
import { useGameStore } from '../../store/gameStore'
import { clubCanOperate, getActiveClub } from '../../store/vereinLogic'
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
  const clickStammtisch = useGameStore((s) => s.clickStammtisch)
  const clickSatzung = useGameStore((s) => s.clickSatzung)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const strukturPunkte = useGameStore((s) => s.strukturPunkte)
  const floating = useGameStore((s) => s.floating)
  const clearFloating = useGameStore((s) => s.clearFloating)
  const clickPulse = useGameStore((s) => s.clickPulse)
  const cooldowns = useGameStore((s) => s.cooldowns)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const cscs = useGameStore((s) => s.cscs)
  const activeCscId = useGameStore((s) => s.activeCscId)
  const setTab = useGameStore((s) => s.setTab)
  const autoStammtisch = shadyOwned.includes('auto_stammtisch')
  const autoSatzung = shadyOwned.includes('auto_satzung')
  const club = getActiveClub(cscs, activeCscId)
  const operable = clubCanOperate(club)
  const clubMembers = club?.isHq ? mitglieder : (club?.members ?? 0)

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
  const cd = (key: string, ms: number) => Math.max(0, (cooldowns[key] ?? 0) - now) / ms

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">
          Akquise · {club?.name ?? 'Verein'}
        </h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          {club?.isHq
            ? 'HQ: Du bist Vorstand. Tippen wirbt für den Gesamtverein – Beiträge füllen die Kasse.'
            : operable
              ? 'Filiale mit Vorstand: Tippen wirbt lokal. Mit gutem Vorstand läuft das später auch ohne Wechsel.'
              : 'Diese Filiale braucht erst einen Vorstand (Personal/Expansion), bevor Akquise und Anbau laufen.'}
        </p>
        <div className="mt-2 text-xs text-emerald-400/80">
          Mitglieder hier: {clubMembers.toLocaleString('de-DE')}
          {club?.isHq ? ` · Imperium gesamt folgt aus HQ + Filialen` : ''}
        </div>
      </div>

      {!operable && (
        <div className="card border-amber-900/50 bg-amber-950/20 p-4">
          <p className="text-sm text-amber-100">
            Gesperrt: keinen Vorstand zugewiesen. Scoute unter Personal und setze jemanden in Expansion
            oder Personal als Vorstand ein.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary text-xs" onClick={() => setTab('personal')}>
              Zum Personal
            </button>
            <button type="button" className="btn btn-ghost text-xs" onClick={() => setTab('expansion')}>
              Zur Expansion
            </button>
          </div>
        </div>
      )}

      <div
        ref={areaRef}
        className={`card relative flex min-h-[280px] flex-col items-center justify-center overflow-hidden p-6 ${!operable ? 'pointer-events-none opacity-40' : ''}`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(16,185,129,0.12),transparent_55%)]" />
        <button
          type="button"
          onClick={onBudClick}
          className={`relative z-10 cursor-pointer border-0 bg-transparent ${pressed ? 'bud-click' : 'bud-pulse'}`}
          aria-label="Mitglieder werben"
        >
          <ResinousBud size={148} key={clickPulse} />
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
            <VereinStamp size={56} />
          </div>
        </button>
        <p className="relative z-10 mt-8 font-display text-sm font-semibold text-emerald-300">
          Tippe die Knospe · Mitglieder & Token
        </p>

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
            className="float-num absolute z-30"
            style={{
              left: `calc(${f.x}% + ${(f.id % 5) * 6 - 12}px)`,
              top: `calc(${f.y}% - 8px)`,
              color: f.color,
            }}
          >
            {f.text}
          </div>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <ActionCard
          title={CLICK_ACTIONS.werbung.label}
          desc={CLICK_ACTIONS.werbung.description}
          cooldown={cd('werbung', CLICK_ACTIONS.werbung.cooldownMs)}
          onClick={() => clickWerbung(50, 40)}
        />
        <ActionCard
          title={CLICK_ACTIONS.stammtisch.label}
          desc={CLICK_ACTIONS.stammtisch.description}
          cooldown={cd('stammtisch', CLICK_ACTIONS.stammtisch.cooldownMs)}
          onClick={() => clickStammtisch()}
          automated={autoStammtisch}
          autoHint="Auto-Stammtisch-Skript aktiv (Firmengeflecht)"
        />
        <ActionCard
          title={CLICK_ACTIONS.satzung.label}
          desc={`${CLICK_ACTIONS.satzung.description} (aktuell: ${strukturPunkte} SP)`}
          cooldown={cd('satzung', CLICK_ACTIONS.satzung.cooldownMs)}
          onClick={() => clickSatzung()}
          automated={autoSatzung}
          autoHint="Notar-Bot aktiv (Firmengeflecht)"
        />
      </div>

      <div className="card p-4">
        <h3 className="font-display font-bold text-emerald-100">Meilenstein-Checkliste</h3>
        <ul className="mt-3 space-y-2">
          {MILESTONES.map((m) => {
            const done = mitglieder >= m.atMitglieder
            return (
              <li
                key={m.id}
                className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${
                  done
                    ? 'border-emerald-700/50 bg-emerald-950/40 text-emerald-200'
                    : 'border-emerald-900/30 text-emerald-200/40'
                }`}
              >
                <span className="mt-0.5">{done ? '✓' : '○'}</span>
                <span>
                  <span className="font-display font-semibold">{m.atMitglieder}+ Mitglieder</span>
                  {' — '}
                  {m.label}
                </span>
              </li>
            )
          })}
        </ul>
        <div className="mt-3 text-xs text-emerald-500/70">
          Freischaltungen:{' '}
          {TABS.filter((t) => t.unlockAtMitglieder > 0)
            .map((t) => `${t.label} (${t.unlockAtMitglieder})`)
            .join(' · ')}
        </div>
      </div>
    </div>
  )
}

function ActionCard({
  title,
  desc,
  cooldown,
  onClick,
  automated = false,
  autoHint,
}: {
  title: string
  desc: string
  cooldown: number
  onClick: () => void
  automated?: boolean
  autoHint?: string
}) {
  const busy = cooldown > 0
  return (
    <div className="card flex min-w-0 flex-col p-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-sm font-bold text-emerald-100">{title}</h3>
        {automated && (
          <span className="shrink-0 rounded border border-sky-700/50 px-1.5 py-0.5 text-[9px] text-sky-300">
            AUTO
          </span>
        )}
      </div>
      <p className="mt-1 flex-1 text-xs text-emerald-200/55">{desc}</p>
      {automated && autoHint && (
        <p className="mt-1 text-[10px] text-sky-400/80">{autoHint}</p>
      )}
      <div className="progress-track mt-3">
        <div className="progress-fill" style={{ width: `${(1 - cooldown) * 100}%` }} />
      </div>
      <button
        type="button"
        className="btn btn-primary mt-2 w-full text-sm"
        disabled={busy || automated}
        onClick={onClick}
      >
        {automated ? 'Läuft automatisch' : busy ? 'Abklingen…' : 'Ausführen'}
      </button>
    </div>
  )
}
