import { useCallback, useEffect, useRef, useState } from 'react'
import {
  CLICK_ACTIONS,
  MILESTONES,
  MILESTONE_ACTIONS,
  RATES,
  TABS,
  UI_COPY,
  akquiseCooldownMult,
  akquiseFiveChance,
  akquiseTokenMult,
  formatEuro,
  progressMitglieder,
} from '../../data/gameConfig'
import { DONATION_SCAM, FAKE_AUDIT, PR_RATES, SILENCE_MONEY } from '../../data/systemsConfig'
import { useGameStore } from '../../store/gameStore'
import { totalEmpireMembers } from '../../store/vereinLogic'
import { ActionPad, PrIcon, StammtischIcon } from '../ActionPad'
import { ParticleLeaf, ResinousBud, VereinStamp } from '../CannabisIcons'
import { LabelWithHelp } from '../HelpHint'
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
  const peakMitglieder = useGameStore((s) => s.peakMitglieder)
  const claimedMilestones = useGameStore((s) => s.claimedMilestones)
  const strukturPunkte = useGameStore((s) => s.strukturPunkte)
  const floating = useGameStore((s) => s.floating)
  const clearFloating = useGameStore((s) => s.clearFloating)
  const clickPulse = useGameStore((s) => s.clickPulse)
  const cooldowns = useGameStore((s) => s.cooldowns)
  const cscs = useGameStore((s) => s.cscs)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const log = useGameStore((s) => s.log)
  const doPrPress = useGameStore((s) => s.doPrPress)
  const runVereinsabend = useGameStore((s) => s.runVereinsabend)
  const runMitgliederversammlung = useGameStore((s) => s.runMitgliederversammlung)
  const runBehoerdentermin = useGameStore((s) => s.runBehoerdentermin)
  const runNetzwerktreffen = useGameStore((s) => s.runNetzwerktreffen)
  const clickStammtisch = useGameStore((s) => s.clickStammtisch)
  const clickSatzung = useGameStore((s) => s.clickSatzung)
  const shredAkten = useGameStore((s) => s.shredAkten)
  const paySilence = useGameStore((s) => s.paySilence)
  const fakeAudit = useGameStore((s) => s.fakeAudit)
  const donationScam = useGameStore((s) => s.donationScam)
  const prBarometer = useGameStore((s) => s.prBarometer)
  const verdacht = useGameStore((s) => s.verdacht)
  const vertrauen = useGameStore((s) => s.vertrauen)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const [scamAmt, setScamAmt] = useState(10_000)
  const progress = progressMitglieder({ mitglieder, peakMitglieder })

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
  const cdTotal =
    CLICK_ACTIONS.werbung.cooldownMs * akquiseCooldownMult(shadyOwned, cscs.length)
  const cdFrac = cdLeft / cdTotal
  const stammtischCd = Math.max(0, (cooldowns.stammtisch ?? 0) - now)
  const stammtischFrac = stammtischCd / CLICK_ACTIONS.stammtisch.cooldownMs
  const satzungCd = Math.max(0, (cooldowns.satzung ?? 0) - now)
  const lastAkquise = log.find(
    (l) =>
      l.text.startsWith('Akquise:') ||
      l.text.startsWith('5er-Akquise') ||
      l.text.startsWith('Akquise ('),
  )
  const empire = totalEmpireMembers(cscs)
  const fivePct = Math.round(akquiseFiveChance(shadyOwned, cscs.length) * 100)
  const tokenMult = akquiseTokenMult(shadyOwned)
  const hasIllegal = shadyOwned.includes('aq_illegal')
  return (
    <div className="space-y-4">
      <div className="card p-4">
        <SectionTitle
          as="h2"
          className="text-lg text-emerald-100"
          title={`${UI_COPY.vereinName} · Zentrale`}
          help="Mitglieder-Akquise tippen – skaliert mit CSC-Anzahl (mehr Hits, mehr Beitritte). Scout findet mit größerem Empire häufiger Vorstandskandidaten. Vertrauen: Stammtisch. StA: PR + Compliance. Schwarzmarkt unter Abpacken."
        />
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-emerald-400/80">
          <span>Imperium: {empire.toLocaleString('de-DE')} Mitgl.</span>
          <span>{cscs.length} CSC(s)</span>
          <LabelWithHelp help={UI_COPY.strukturHelp}>
            {UI_COPY.strukturLabel}: {strukturPunkte}
          </LabelWithHelp>
          <span>CD ×{akquiseCooldownMult(shadyOwned, cscs.length).toFixed(2)}</span>
          <span>Token ×{tokenMult.toFixed(2)}</span>
          {fivePct > 0 && <span className="text-amber-300">Großer Hit {fivePct}%</span>}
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
          help={`Stammtisch: +${RATES.clickVertrauenGain} Vertrauen. Satzung: +${RATES.satzungStrukturGain} SP (Struktur für neue CSCs). PR: senkt StA, Barometer-Schild ab ${PR_RATES.shieldAt}.`}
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
        <div className="mt-3 rounded-lg border border-emerald-800/50 bg-[#0a1210] p-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <LabelWithHelp
                help={UI_COPY.strukturHelp}
                className="font-display text-xs font-bold text-emerald-100"
              >
                Satzung umformulieren
              </LabelWithHelp>
              <p className="mt-1 text-[10px] text-emerald-200/55">
                +{RATES.satzungStrukturGain} SP · kostenlos · CD{' '}
                {(CLICK_ACTIONS.satzung.cooldownMs / 1000).toFixed(0)}s. Später: Notar-Bot +
                monatliche Pflege.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary shrink-0 text-[10px]"
              disabled={satzungCd > 0}
              onClick={() => clickSatzung()}
            >
              {satzungCd > 0
                ? `CD ${(satzungCd / 1000).toFixed(0)}s`
                : `+${RATES.satzungStrukturGain} SP`}
            </button>
          </div>
        </div>
        <PrBarometerStrip prBarometer={prBarometer} />
      </div>

      <div className="card border-sky-900/40 p-4">
        <SectionTitle
          title={<span className="text-sky-100">StA & Büro-Tricks</span>}
          help="Compliance und Buchhaltung – nicht Abpacken & Ausgabe. Anwalt/Verteidiger bleiben Scheinverträge unter Team."
        />
        <p className="mt-1 text-xs text-emerald-200/60">
          StA aktuell {verdacht.toFixed(0)} %. Ware-Deals (Illegal verkaufen / Vernichten) bleiben unter
          Abpacken.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div className="rounded-lg border border-emerald-800/50 bg-[#0a1210] p-3">
            <div className="font-display text-xs font-bold text-emerald-100">Akten schreddern</div>
            <p className="mt-1 text-[10px] text-emerald-200/50">
              −{formatEuro(RATES.shredCostKasse)} · StA −{RATES.shredVerdachtReduce}
            </p>
            <button
              type="button"
              className="btn btn-primary mt-2 w-full text-[10px]"
              disabled={
                vereinKasse < RATES.shredCostKasse ||
                Math.max(0, (cooldowns.shred ?? 0) - now) > 0
              }
              onClick={() => shredAkten()}
            >
              {Math.max(0, (cooldowns.shred ?? 0) - now) > 0
                ? `CD ${(Math.max(0, (cooldowns.shred ?? 0) - now) / 1000).toFixed(0)}s`
                : 'Schreddern'}
            </button>
          </div>
          <div className="rounded-lg border border-sky-900/40 bg-[#0a1210] p-3">
            <div className="font-display text-xs font-bold text-sky-100">Schweigegeld</div>
            <p className="mt-1 text-[10px] text-emerald-200/50">
              −{formatEuro(SILENCE_MONEY.costPrivat)} privat · StA −{SILENCE_MONEY.verdachtReduce}
            </p>
            <button
              type="button"
              className="btn btn-ghost mt-2 w-full text-[10px]"
              disabled={
                privatVermoegen < SILENCE_MONEY.costPrivat ||
                Math.max(0, (cooldowns.silence ?? 0) - now) > 0
              }
              onClick={() => paySilence()}
            >
              {Math.max(0, (cooldowns.silence ?? 0) - now) > 0
                ? `CD ${(Math.max(0, (cooldowns.silence ?? 0) - now) / 1000).toFixed(0)}s`
                : 'Zahlen'}
            </button>
          </div>
          <div className="rounded-lg border border-purple-900/40 bg-[#0a1210] p-3">
            <div className="font-display text-xs font-bold text-purple-100">Schein-Audit</div>
            <p className="mt-1 text-[10px] text-emerald-200/50">
              −{formatEuro(FAKE_AUDIT.costKasse)} · StA −{FAKE_AUDIT.verdachtReduce} · +
              {FAKE_AUDIT.strukturGain} SP
            </p>
            <button
              type="button"
              className="btn btn-haze mt-2 w-full text-[10px]"
              disabled={
                vereinKasse < FAKE_AUDIT.costKasse ||
                Math.max(0, (cooldowns.audit ?? 0) - now) > 0
              }
              onClick={() => fakeAudit()}
            >
              {Math.max(0, (cooldowns.audit ?? 0) - now) > 0
                ? `CD ${(Math.max(0, (cooldowns.audit ?? 0) - now) / 1000).toFixed(0)}s`
                : 'Audit kaufen'}
            </button>
          </div>
        </div>

        <div className="mt-3 rounded-lg border border-amber-900/40 bg-[#120f0a] p-3">
          <div className="font-display text-sm font-bold text-amber-100">Spendenquittung-Trick</div>
          <p className="mt-1 text-[10px] text-emerald-200/50">
            Vereinskasse → Privat ({Math.round(DONATION_SCAM.privatRatio * 100)} %), StA +
            {DONATION_SCAM.verdachtFlat}
          </p>
          <input
            type="range"
            min={DONATION_SCAM.minTake}
            max={DONATION_SCAM.maxTake}
            step={1000}
            value={scamAmt}
            onChange={(e) => setScamAmt(Number(e.target.value))}
            className="mt-2 w-full"
          />
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[10px] text-amber-200/70">
            <span>{formatEuro(scamAmt)}</span>
            <button
              type="button"
              className="btn btn-gold text-[10px]"
              disabled={
                vereinKasse < DONATION_SCAM.minTake ||
                Math.max(0, (cooldowns.donation ?? 0) - now) > 0
              }
              onClick={() => donationScam(scamAmt)}
            >
              {Math.max(0, (cooldowns.donation ?? 0) - now) > 0
                ? `CD ${(Math.max(0, (cooldowns.donation ?? 0) - now) / 1000).toFixed(0)}s`
                : 'Quittung fälschen'}
            </button>
          </div>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display font-bold text-emerald-100">CSCs im Imperium</h3>
          <span className="text-[10px] text-emerald-600">{cscs.length}</span>
        </div>
        <div className="mt-2 max-h-[min(40vh,18rem)] overflow-y-auto overscroll-contain rounded border border-emerald-950/80">
          <div className="grid gap-1.5 p-1.5 sm:grid-cols-2">
            {cscs.map((c) => (
              <div
                key={c.id}
                className="rounded border border-emerald-900/40 bg-[#0a1210] px-2.5 py-1.5 text-xs"
              >
                <div className="font-display truncate font-semibold text-emerald-100">
                  {c.name}
                </div>
                <div className="truncate text-[10px] text-emerald-500">
                  {c.members.toLocaleString('de-DE')} Mitgl. ·{' '}
                  {c.manager === 'player'
                    ? 'du'
                    : c.manager === 'loyal'
                      ? 'Vorstand'
                      : c.manager === 'ki'
                        ? 'KI'
                        : 'ohne Leitung'}
                  {c.hasStrohmann ? ' · S' : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-4">
        <SectionTitle
          title="Meilensteine"
          help="Einmal erreicht = dauerhaft frei (Peak-Mitglieder). Tabs, Skills und Aktionen bleiben auch bei Mitgliederverlust."
        />
        <p className="mt-1 text-[10px] text-emerald-600">
          Aktuell {mitglieder.toLocaleString('de-DE')} · Peak{' '}
          {progress.toLocaleString('de-DE')}
        </p>
        <div className="mt-2 space-y-1 text-xs">
          {MILESTONES.map((m) => {
            const done = claimedMilestones.includes(m.id)
            return (
              <div
                key={m.id}
                className={`flex justify-between gap-2 ${done ? 'text-emerald-300' : 'text-emerald-200/60'}`}
              >
                <span>
                  {done ? '✓' : '·'} {m.label}
                  {done && m.buffLabel ? (
                    <span className="text-emerald-600"> · {m.buffLabel}</span>
                  ) : null}
                </span>
                <span className="shrink-0 text-emerald-600">{m.atMitglieder}+</span>
              </div>
            )
          })}
        </div>
        <div className="mt-3 text-[10px] text-emerald-600">
          Freischaltungen:{' '}
          {TABS.filter((t) => progress >= t.unlockAtMitglieder)
            .map((t) => t.label)
            .join(' · ')}
        </div>
      </div>

      {(claimedMilestones.includes('m60') ||
        claimedMilestones.includes('m200') ||
        claimedMilestones.includes('m750') ||
        claimedMilestones.includes('m1500')) && (
        <div className="card border-amber-800/40 p-4">
          <SectionTitle
            title="Imperiums-Termine"
            help="Große Aktions-Buttons aus Meilensteinen. Tippen startet die Aktion – langer Cooldown, spürbare Kosten."
          />
          <p className="mt-1 text-[11px] text-amber-200/70">
            Tippen = Aktion starten. Jeder Termin kostet und hat lange Pause.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {claimedMilestones.includes(MILESTONE_ACTIONS.vereinsabend.milestoneId) && (
              <MilestoneActionButton
                label={MILESTONE_ACTIONS.vereinsabend.label}
                blurb={MILESTONE_ACTIONS.vereinsabend.blurb}
                cta={MILESTONE_ACTIONS.vereinsabend.cta}
                cost={`−${formatEuro(MILESTONE_ACTIONS.vereinsabend.costKasse)} Kasse`}
                cdLeft={Math.max(0, (cooldowns.vereinsabend ?? 0) - now)}
                cdTotal={MILESTONE_ACTIONS.vereinsabend.cooldownMs}
                onClick={runVereinsabend}
              />
            )}
            {claimedMilestones.includes(
              MILESTONE_ACTIONS.mitgliederversammlung.milestoneId,
            ) && (
              <MilestoneActionButton
                label={MILESTONE_ACTIONS.mitgliederversammlung.label}
                blurb={MILESTONE_ACTIONS.mitgliederversammlung.blurb}
                cta={MILESTONE_ACTIONS.mitgliederversammlung.cta}
                cost={`−${formatEuro(MILESTONE_ACTIONS.mitgliederversammlung.costKasse)} Kasse`}
                cdLeft={Math.max(0, (cooldowns.mv ?? 0) - now)}
                cdTotal={MILESTONE_ACTIONS.mitgliederversammlung.cooldownMs}
                onClick={runMitgliederversammlung}
              />
            )}
            {claimedMilestones.includes(MILESTONE_ACTIONS.behoerdentermin.milestoneId) && (
              <MilestoneActionButton
                label={MILESTONE_ACTIONS.behoerdentermin.label}
                blurb={MILESTONE_ACTIONS.behoerdentermin.blurb}
                cta={MILESTONE_ACTIONS.behoerdentermin.cta}
                cost={`−${formatEuro(MILESTONE_ACTIONS.behoerdentermin.costPrivat)} Privat`}
                cdLeft={Math.max(0, (cooldowns.behoerde ?? 0) - now)}
                cdTotal={MILESTONE_ACTIONS.behoerdentermin.cooldownMs}
                onClick={runBehoerdentermin}
              />
            )}
            {claimedMilestones.includes(MILESTONE_ACTIONS.netzwerktreffen.milestoneId) && (
              <MilestoneActionButton
                label={MILESTONE_ACTIONS.netzwerktreffen.label}
                blurb={MILESTONE_ACTIONS.netzwerktreffen.blurb}
                cta={MILESTONE_ACTIONS.netzwerktreffen.cta}
                cost={`−${formatEuro(MILESTONE_ACTIONS.netzwerktreffen.costKasse)} Kasse · ≥${MILESTONE_ACTIONS.netzwerktreffen.minCscs} CSCs`}
                cdLeft={Math.max(0, (cooldowns.netzwerk ?? 0) - now)}
                cdTotal={MILESTONE_ACTIONS.netzwerktreffen.cooldownMs}
                onClick={runNetzwerktreffen}
              />
            )}
          </div>
        </div>
      )}

    </div>
  )
}

function MilestoneActionButton({
  label,
  blurb,
  cta,
  cost,
  cdLeft,
  cdTotal,
  onClick,
}: {
  label: string
  blurb: string
  cta: string
  cost: string
  cdLeft: number
  cdTotal: number
  onClick: () => void
}) {
  const busy = cdLeft > 0
  const frac = busy ? Math.min(1, cdLeft / Math.max(1, cdTotal)) : 0
  return (
    <button
      type="button"
      className={`relative w-full overflow-hidden rounded-xl border px-4 py-3.5 text-left transition ${
        busy
          ? 'cursor-not-allowed border-emerald-950/80 bg-[#0a1210] opacity-70'
          : 'border-amber-600/55 bg-gradient-to-br from-amber-900/45 to-[#120e08] shadow-[0_0_18px_rgba(245,158,11,0.12)] hover:-translate-y-0.5 hover:border-amber-400/70'
      }`}
      disabled={busy}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-display text-base font-bold text-amber-100">{label}</span>
        <span
          className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
            busy ? 'bg-emerald-950 text-emerald-500' : 'bg-amber-500/90 text-amber-950'
          }`}
        >
          {busy ? `${Math.ceil(cdLeft / 1000)}s` : 'Aktion'}
        </span>
      </div>
      <p className="mt-1.5 text-[11px] leading-snug text-emerald-100/70">{blurb}</p>
      <p className="mt-2 text-[11px] font-semibold text-amber-300/90">{cost}</p>
      <p
        className={`mt-2 font-display text-sm font-bold ${
          busy ? 'text-emerald-700' : 'text-lime-300'
        }`}
      >
        {busy ? 'Abklingzeit…' : `▶ ${cta}`}
      </p>
      {busy && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-950">
          <div
            className="h-full bg-amber-600/70 transition-[width]"
            style={{ width: `${(1 - frac) * 100}%` }}
          />
        </div>
      )}
    </button>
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
