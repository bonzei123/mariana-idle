import { useEffect, useState } from 'react'
import { RATES, formatEuro, formatGrams } from '../../data/gameConfig'
import {
  BURN_STOCK,
  DONATION_SCAM,
  FAKE_AUDIT,
  SILENCE_MONEY,
  STREET_SALE,
} from '../../data/systemsConfig'
import { useGameStore } from '../../store/gameStore'
import { totalEmpireMembers } from '../../store/vereinLogic'
import { ActionPad, CureIcon, DispenseIcon } from '../ActionPad'

export function ErnteTab() {
  const cannabisVorrat = useGameStore((s) => s.cannabisVorrat)
  const trimmedBuffer = useGameStore((s) => s.trimmedBuffer)
  const cscs = useGameStore((s) => s.cscs)
  const npcs = useGameStore((s) => s.npcs)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const verdacht = useGameStore((s) => s.verdacht)
  const cooldowns = useGameStore((s) => s.cooldowns)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const pipelineJob = useGameStore((s) => s.pipelineJob)
  const streetSell = useGameStore((s) => s.streetSell)
  const donationScam = useGameStore((s) => s.donationScam)
  const paySilence = useGameStore((s) => s.paySilence)
  const burnStock = useGameStore((s) => s.burnStock)
  const fakeAudit = useGameStore((s) => s.fakeAudit)
  const shredAkten = useGameStore((s) => s.shredAkten)
  const manualTrim = useGameStore((s) => s.manualTrim)
  const manualDispense = useGameStore((s) => s.manualDispense)
  const staff = useGameStore((s) => s.staff)

  const [sellG, setSellG] = useState(500)
  const [burnG, setBurnG] = useState(500)
  const [scamAmt, setScamAmt] = useState(10_000)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (!pipelineJob) return
    const id = window.setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(id)
  }, [pipelineJob])

  const ernteNpcs = npcs.filter((n) => n.role === 'ernte')
  const ausgabeNpcs = npcs.filter((n) => n.role === 'ausgabe')

  const ernteStat =
    ernteNpcs.reduce((a, n) => a + (n.koerperlich * 0.6 + n.geistig * 0.4), 0) /
    Math.max(1, ernteNpcs.length)
  const ausgabeStat =
    ausgabeNpcs.reduce((a, n) => a + n.geistig, 0) / Math.max(1, ausgabeNpcs.length)

  const hasTrimCrew = ernteNpcs.length > 0 || staff.ernter > 0
  const hasDistCrew = ausgabeNpcs.length > 0 || staff.ausgabe > 0
  let trimBase = hasTrimCrew ? RATES.trimCapacityBase : RATES.trimCapacityBase * 0.08
  if (shadyOwned.includes('cure_rack')) trimBase *= 1.35
  if (shadyOwned.includes('schere_waage')) trimBase *= 1.12
  const trimCap =
    trimBase +
    staff.ernter * RATES.trimCapacityBase * 0.28 +
    ernteNpcs.length * RATES.trimCapacityBase * 0.32 * (0.45 + ernteStat / 160)
  let distBase = hasDistCrew ? RATES.distributionCapacityBase : RATES.distributionCapacityBase * 0.08
  if (shadyOwned.includes('ausgabe_desk')) distBase *= 1.4
  if (shadyOwned.includes('ausgabe_247')) distBase *= 1.2
  if (shadyOwned.includes('retail_flow')) distBase *= 1.25
  const distCap =
    distBase +
    staff.ausgabe * RATES.distributionCapacityBase * 0.26 +
    ausgabeNpcs.length * RATES.distributionCapacityBase * 0.34 * (0.4 + ausgabeStat / 140)
  const demand = totalEmpireMembers(cscs) * RATES.memberDemandGramsPerMonth
  const coverage = demand > 0 ? Math.min(100, (distCap / demand) * 100) : 100
  const stock = cannabisVorrat + trimmedBuffer
  const net = shadyOwned.includes(STREET_SALE.skillId)
  const sellPreview =
    Math.min(sellG, stock) *
    STREET_SALE.euroPerGram *
    (net ? STREET_SALE.skillEuroMult : 1)
  const sellHeat =
    (Math.min(sellG, stock) / 100) *
    STREET_SALE.verdachtPer100g *
    (net ? STREET_SALE.skillVerdachtMult : 1)

  const cdLeft = (key: string) => Math.max(0, (cooldowns[key] ?? 0) - now)
  const job = pipelineJob
  const jobProg =
    job && job.endsAt > job.startedAt
      ? Math.min(1, Math.max(0, (now - job.startedAt) / (job.endsAt - job.startedAt)))
      : 0
  const jobLeft = job ? Math.max(0, (job.endsAt - now) / 1000) : 0
  const stationBusy = !!job

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h2 className="font-display text-lg font-bold text-emerald-100">Veredelung & Abgabe</h2>
        <p className="mt-1 text-sm text-emerald-200/60">
          Pipeline: Anbau erntet Pflanzen → Roh. Cure/Trimm-NPCs curen. Ausgabe gibt ab.
          Ohne Cure-Crew stoppt Auto-Ernte bei Roh-Stau. NPC-Stats verkürzen Auto-Cooldowns.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric label="Roh-Vorrat" value={formatGrams(cannabisVorrat)} />
        <Metric label="Getrimmt (Puffer)" value={formatGrams(trimmedBuffer)} />
        <Metric label="Vereinskasse" value={`${vereinKasse.toFixed(0)} €`} />
      </div>

      <div className="card border-emerald-700/40 p-4">
        <h3 className="font-display font-bold text-emerald-100">Manuell · Stationen</h3>
        <p className="mt-1 text-xs text-emerald-200/55">
          Nur eine Station gleichzeitig. Tippen startet eine Charge/Schicht mit Laufzeit – kein
          Doppel-Spam. Personal verkürzt und vergrößert Batches.
        </p>
        {stationBusy && (
          <p className="mt-2 text-[11px] text-lime-200/80">
            Aktiv:{' '}
            {job!.kind === 'cure' ? 'Cure-Regale' : 'Ausgabe-Schalter'} ·{' '}
            {job!.grams.toFixed(0)} g · noch {jobLeft.toFixed(1)}s
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-3 sm:flex-nowrap">
          <ActionPad
            tone="cure"
            title={
              job?.kind === 'cure'
                ? `Curen ${jobLeft.toFixed(1)}s`
                : stationBusy
                  ? 'Wartet auf Station'
                  : 'Cure ansetzen'
            }
            subtitle={
              job?.kind === 'cure'
                ? `${job.grams.toFixed(0)} g in den Regalen`
                : cannabisVorrat < 1
                  ? 'Kein Roh-Vorrat'
                  : `Charge ~${RATES.manualTrimBaseG} g+ · ${(RATES.manualCureDurationMs / 1000).toFixed(0)}s`
            }
            icon={<CureIcon size={26} />}
            ready={cannabisVorrat >= 1 && !stationBusy}
            disabled={cannabisVorrat < 1 || (stationBusy && job?.kind !== 'cure')}
            busy={job?.kind === 'cure'}
            progressFrac={job?.kind === 'cure' ? jobProg : 0}
            onClick={() => manualTrim()}
          />
          <ActionPad
            tone="dispense"
            title={
              job?.kind === 'dispense'
                ? `Ausgabe ${jobLeft.toFixed(1)}s`
                : stationBusy
                  ? 'Wartet auf Station'
                  : 'Ausgabe-Schicht'
            }
            subtitle={
              job?.kind === 'dispense'
                ? `${job.grams.toFixed(0)} g am Schalter`
                : trimmedBuffer < 1
                  ? 'Erst curen'
                  : `Schicht ~${RATES.manualDispenseBaseG} g+ → € · ${(RATES.manualDispenseDurationMs / 1000).toFixed(0)}s`
            }
            icon={<DispenseIcon size={26} />}
            ready={trimmedBuffer >= 1 && !stationBusy}
            disabled={trimmedBuffer < 1 || (stationBusy && job?.kind !== 'dispense')}
            busy={job?.kind === 'dispense'}
            progressFrac={job?.kind === 'dispense' ? jobProg : 0}
            onClick={() => manualDispense()}
          />
        </div>
      </div>

      {stock > RATES.lagerSoftcapG && (
        <div className="rounded-lg border border-amber-800/50 bg-amber-950/20 px-3 py-2 text-xs text-amber-200/90">
          Über Softcap ({RATES.lagerSoftcapG} g): monatlich Lagerkosten und Verderb. Gesamtbestand{' '}
          {formatGrams(stock)}.
        </div>
      )}

      <div className="card p-4">
        <h3 className="font-display font-bold text-emerald-100">Cure-Station (Auto)</h3>
        <p className="mt-1 text-xs text-emerald-200/50">
          Kapazität: {trimCap.toFixed(0)} g/Monat · {ernteNpcs.length} Cure-NPC
          {staff.ernter > 0 ? ` · Staff ${staff.ernter}` : ''}
          {ernteNpcs.length > 0 ? ` · Ø-Fit ${ernteStat.toFixed(0)}` : ''}
          {!hasTrimCrew ? ' · nur Rest-Auto ohne Personal' : ''}
        </p>
        {ernteNpcs.length === 0 ? (
          <p className="mt-2 text-xs text-amber-300/80">
            Niemand zugewiesen – manuell curen oder NPCs auf „Cure / Trimm“ setzen.
          </p>
        ) : (
          <ul className="mt-2 space-y-1 text-xs text-emerald-200/70">
            {ernteNpcs.map((n) => (
              <li key={n.id}>
                {n.name} · K{n.koerperlich} / I{n.geistig}
              </li>
            ))}
          </ul>
        )}
        <div className="progress-track mt-3">
          <div
            className="progress-fill"
            style={{ width: `${Math.min(100, (trimmedBuffer / Math.max(1, trimCap)) * 100)}%` }}
          />
        </div>
      </div>

      <div className="card p-4">
        <h3 className="font-display font-bold text-emerald-100">Ausgabestelle (Auto)</h3>
        <p className="mt-1 text-xs text-emerald-200/50">
          Ausgabekapazität: {distCap.toFixed(0)} g/Monat · {ausgabeNpcs.length} Ausgabe-NPC
          {staff.ausgabe > 0 ? ` · Staff ${staff.ausgabe}` : ''} · Bedarf ~
          {demand.toFixed(0)} g/Monat
          {!hasDistCrew ? ' · nur Rest-Auto ohne Personal' : ''}
        </p>
        {ausgabeNpcs.length === 0 ? (
          <p className="mt-2 text-xs text-amber-300/80">
            Niemand an der Ausgabe – manuell ausgeben oder NPCs zuweisen (Geistig wichtig).
          </p>
        ) : (
          <ul className="mt-2 space-y-1 text-xs text-emerald-200/70">
            {ausgabeNpcs.map((n) => (
              <li key={n.id}>
                {n.name} · Intelligenz {n.geistig}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3">
          <div className="mb-1 flex justify-between text-[10px] text-emerald-500">
            <span>Versorgungsgrad</span>
            <span>{coverage.toFixed(0)}%</span>
          </div>
          <div className="progress-track">
            <div
              className={coverage < 40 ? 'progress-fill warn' : 'progress-fill'}
              style={{ width: `${coverage}%` }}
            />
          </div>
        </div>
      </div>

      <div className="card border-rose-900/40 p-4">
        <h3 className="font-display font-bold text-rose-200">Schwarzmarkt & Tricks</h3>
        <p className="mt-1 text-xs text-emerald-200/60">
          Viel Plus, viel StA-Verdacht (aktuell {verdacht.toFixed(0)} %). Skill „Schwarzmarkt-Netz“
          verbessert Deals.
          {net ? ' · Netz aktiv.' : ''}
        </p>

        <div className="mt-3 space-y-3">
          <div className="rounded-lg border border-rose-900/40 bg-[#120a0a] p-3">
            <div className="font-display text-sm font-bold text-rose-100">Illegal verkaufen</div>
            <p className="mt-1 text-[10px] text-emerald-200/50">
              Gras → Privatkonto. ~{formatEuro(sellPreview)} · StA +{sellHeat.toFixed(1)}
            </p>
            <input
              type="range"
              min={STREET_SALE.minGrams}
              max={STREET_SALE.maxGrams}
              step={50}
              value={sellG}
              onChange={(e) => setSellG(Number(e.target.value))}
              className="mt-2 w-full"
            />
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[10px] text-rose-200/70">
              <span>{sellG} g</span>
              <button
                type="button"
                className="btn btn-danger text-[10px]"
                disabled={
                  stock < STREET_SALE.minGrams || cdLeft('street') > 0
                }
                onClick={() => streetSell(sellG)}
              >
                {cdLeft('street') > 0
                  ? `CD ${(cdLeft('street') / 1000).toFixed(0)}s`
                  : 'Deal machen'}
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-amber-900/40 bg-[#120f0a] p-3">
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
                  vereinKasse < DONATION_SCAM.minTake || cdLeft('donation') > 0
                }
                onClick={() => donationScam(scamAmt)}
              >
                {cdLeft('donation') > 0
                  ? `CD ${(cdLeft('donation') / 1000).toFixed(0)}s`
                  : 'Quittung fälschen'}
              </button>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-emerald-800/50 bg-[#0a1210] p-3">
              <div className="font-display text-xs font-bold text-emerald-100">Akten schreddern</div>
              <p className="mt-1 text-[10px] text-emerald-200/50">
                −{formatEuro(RATES.shredCostKasse)} · Verdacht −{RATES.shredVerdachtReduce}
              </p>
              <button
                type="button"
                className="btn btn-primary mt-2 w-full text-[10px]"
                disabled={
                  vereinKasse < RATES.shredCostKasse || cdLeft('shred') > 0
                }
                onClick={() => shredAkten()}
              >
                {cdLeft('shred') > 0
                  ? `CD ${(cdLeft('shred') / 1000).toFixed(0)}s`
                  : 'Schreddern'}
              </button>
            </div>
            <div className="rounded-lg border border-sky-900/40 bg-[#0a1210] p-3">
              <div className="font-display text-xs font-bold text-sky-100">Schweigegeld</div>
              <p className="mt-1 text-[10px] text-emerald-200/50">
                −{formatEuro(SILENCE_MONEY.costPrivat)} privat · Verdacht −
                {SILENCE_MONEY.verdachtReduce}
              </p>
              <button
                type="button"
                className="btn btn-ghost mt-2 w-full text-[10px]"
                disabled={
                  privatVermoegen < SILENCE_MONEY.costPrivat || cdLeft('silence') > 0
                }
                onClick={() => paySilence()}
              >
                {cdLeft('silence') > 0
                  ? `CD ${(cdLeft('silence') / 1000).toFixed(0)}s`
                  : 'Zahlen'}
              </button>
            </div>
            <div className="rounded-lg border border-emerald-900/40 bg-[#0a1210] p-3">
              <div className="font-display text-xs font-bold text-emerald-100">Vernichten</div>
              <p className="mt-1 text-[10px] text-emerald-200/50">
                Bestand runter, etwas weniger StA
              </p>
              <input
                type="range"
                min={BURN_STOCK.minGrams}
                max={BURN_STOCK.maxGrams}
                step={100}
                value={burnG}
                onChange={(e) => setBurnG(Number(e.target.value))}
                className="mt-2 w-full"
              />
              <button
                type="button"
                className="btn btn-ghost mt-2 w-full text-[10px]"
                disabled={stock < BURN_STOCK.minGrams || cdLeft('burn') > 0}
                onClick={() => burnStock(burnG)}
              >
                {cdLeft('burn') > 0
                  ? `CD ${(cdLeft('burn') / 1000).toFixed(0)}s`
                  : `${burnG} g weg`}
              </button>
            </div>
            <div className="rounded-lg border border-purple-900/40 bg-[#0a1210] p-3">
              <div className="font-display text-xs font-bold text-purple-100">Schein-Audit</div>
              <p className="mt-1 text-[10px] text-emerald-200/50">
                −{formatEuro(FAKE_AUDIT.costKasse)} · Verdacht −{FAKE_AUDIT.verdachtReduce} · +
                {FAKE_AUDIT.strukturGain} SP
              </p>
              <button
                type="button"
                className="btn btn-haze mt-2 w-full text-[10px]"
                disabled={vereinKasse < FAKE_AUDIT.costKasse || cdLeft('audit') > 0}
                onClick={() => fakeAudit()}
              >
                {cdLeft('audit') > 0
                  ? `CD ${(cdLeft('audit') / 1000).toFixed(0)}s`
                  : 'Audit kaufen'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-3">
      <div className="text-[10px] uppercase tracking-wider text-emerald-500">{label}</div>
      <div className="font-display text-xl font-bold text-emerald-200">{value}</div>
    </div>
  )
}
