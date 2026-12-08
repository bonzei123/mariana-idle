import { useEffect, useState } from 'react'
import {
  RATES,
  formatEuro,
  formatGrams,
  lagerComfortLimitG,
  trimmedPauseAlwaysG,
  trimmedPauseWithoutCrewG,
} from '../../data/gameConfig'
import { BURN_STOCK, STREET_SALE } from '../../data/systemsConfig'
import { useGameStore } from '../../store/gameStore'
import { computeDistBatch, computeTrimBatch } from '../../store/pipelineCapacity'
import { totalEmpireMembers } from '../../store/vereinLogic'
import { ActionPad, CureIcon, DispenseIcon } from '../ActionPad'
import { SectionTitle } from '../SectionTitle'

export function ErnteTab() {
  const cannabisVorrat = useGameStore((s) => s.cannabisVorrat)
  const trimmedBuffer = useGameStore((s) => s.trimmedBuffer)
  const cscs = useGameStore((s) => s.cscs)
  const npcs = useGameStore((s) => s.npcs)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const verdacht = useGameStore((s) => s.verdacht)
  const cooldowns = useGameStore((s) => s.cooldowns)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const pipelineJob = useGameStore((s) => s.pipelineJob)
  const streetSell = useGameStore((s) => s.streetSell)
  const burnStock = useGameStore((s) => s.burnStock)
  const manualTrim = useGameStore((s) => s.manualTrim)
  const manualDispense = useGameStore((s) => s.manualDispense)
  const staff = useGameStore((s) => s.staff)

  const [sellG, setSellG] = useState(500)
  const [burnG, setBurnG] = useState(500)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (!pipelineJob) return
    const id = window.setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(id)
  }, [pipelineJob])

  const packNpcs = npcs.filter((n) => n.role === 'ernte')
  const ausgabeNpcs = npcs.filter((n) => n.role === 'ausgabe')
  const packStat =
    packNpcs.reduce((a, n) => a + (n.koerperlich * 0.6 + n.geistig * 0.4), 0) /
    Math.max(1, packNpcs.length)

  const hasPackCrew = packNpcs.length > 0 || staff.ernter > 0
  const hasDistCrew = ausgabeNpcs.length > 0 || staff.ausgabe > 0
  const trimCap = computeTrimBatch({
    shadyOwned,
    staffErnter: staff.ernter,
    ernteNpcs: packNpcs,
  })
  const distCap = computeDistBatch({
    shadyOwned,
    staffAusgabe: staff.ausgabe,
    ausgabeNpcs,
    cscCount: cscs.length,
  })
  const packWaiting =
    (!hasDistCrew && trimmedBuffer >= trimmedPauseWithoutCrewG(cscs.length)) ||
    trimmedBuffer >= trimmedPauseAlwaysG(cscs.length)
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
        <SectionTitle
          as="h2"
          title="Abpacken & Ausgabe"
          help="Pipeline: Roh → Abpacken → Ausgabe an Mitglieder. Volle Regale: Abpacken und Ausgabe ziehen mehrere Schichten nach; ohne Platz wartet die Ernte. StA-Tools liegen in der Zentrale."
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric label="Roh-Vorrat" value={formatGrams(cannabisVorrat)} />
        <Metric label="Abgepackt" value={formatGrams(trimmedBuffer)} />
        <Metric label="Vereinskasse" value={`${vereinKasse.toFixed(0)} €`} />
      </div>

      <div className="card border-emerald-700/40 p-4">
        <SectionTitle
          title="Manuell · Stationen"
          help="Nur eine Station gleichzeitig. Tippen startet Charge/Schicht mit Laufzeit. Personal verkürzt und vergrößert die Schichten."
        />
        {stationBusy && (
          <p className="mt-2 text-[11px] text-lime-200/80">
            Aktiv:{' '}
            {job!.kind === 'cure' ? 'Abpack-Tisch' : 'Ausgabe-Schalter'} ·{' '}
            {job!.grams.toFixed(0)} g · noch {jobLeft.toFixed(1)}s
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-3 sm:flex-nowrap">
          <ActionPad
            tone="cure"
            title={
              job?.kind === 'cure'
                ? `Abpacken ${jobLeft.toFixed(1)}s`
                : stationBusy
                  ? 'Wartet auf Station'
                  : 'Abpacken starten'
            }
            subtitle={
              job?.kind === 'cure'
                ? `${job.grams.toFixed(0)} g am Tisch`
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
                  ? 'Erst abpacken'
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

      {stock > lagerComfortLimitG(cscs.length) && (
        <div className="rounded-lg border border-amber-800/50 bg-amber-950/20 px-3 py-2 text-xs text-amber-200/90">
          Kellerdruck: ab {lagerComfortLimitG(cscs.length).toLocaleString('de-DE')} g (
          {cscs.length} CSC) monatlich Miete und Verderb. Gesamtbestand {formatGrams(stock)}.
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card p-3">
          <h3 className="font-display text-sm font-bold text-emerald-100">
            Abpacken (Auto)
          </h3>
          <p className="mt-0.5 text-[10px] leading-snug text-emerald-200/50">
            ~{trimCap.toFixed(0)} g/Schicht · {packNpcs.length} NPC
            {staff.ernter > 0 ? ` · Staff ${staff.ernter}` : ''}
            {packNpcs.length > 0 ? ` · Ø-Fit ${packStat.toFixed(0)}` : ''}
            {!hasPackCrew
              ? ' · ohne Personal kaum Durchsatz'
              : packWaiting
                ? ' · wartet – Schalter voll, erst ausgeben'
                : ''}
          </p>
          {packNpcs.length === 0 ? (
            <p className="mt-1.5 text-[10px] text-amber-300/80">
              Niemand zugewiesen – manuell abpacken oder NPCs auf „Abpacken“ setzen.
            </p>
          ) : (
            <ul className="mt-1.5 max-h-20 space-y-0.5 overflow-y-auto overscroll-contain pr-1 text-[10px] leading-tight text-emerald-200/70">
              {packNpcs.map((n) => (
                <li key={n.id} className="truncate">
                  {n.name} · K{n.koerperlich} / I{n.geistig}
                </li>
              ))}
            </ul>
          )}
          <div className="progress-track mt-2 h-1.5">
            <div
              className="progress-fill"
              style={{
                width: `${Math.min(100, (trimmedBuffer / Math.max(1, trimCap)) * 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="card p-3">
          <h3 className="font-display text-sm font-bold text-emerald-100">
            Ausgabe (Auto)
          </h3>
          <p className="mt-0.5 text-[10px] leading-snug text-emerald-200/50">
            ~{distCap.toFixed(0)} g/Schicht · {ausgabeNpcs.length} NPC
            {staff.ausgabe > 0 ? ` · Staff ${staff.ausgabe}` : ''} · Bedarf ~
            {demand.toFixed(0)} g/Mo
            {!hasDistCrew ? ' · ohne Personal kaum Durchsatz' : ''}
          </p>
          {ausgabeNpcs.length === 0 ? (
            <p className="mt-1.5 text-[10px] text-amber-300/80">
              Niemand am Schalter – manuell ausgeben oder NPCs zuweisen (Geistig).
            </p>
          ) : (
            <ul className="mt-1.5 max-h-20 space-y-0.5 overflow-y-auto overscroll-contain pr-1 text-[10px] leading-tight text-emerald-200/70">
              {ausgabeNpcs.map((n) => (
                <li key={n.id} className="truncate">
                  {n.name} · Intelligenz {n.geistig}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-2">
            <div className="mb-0.5 flex justify-between text-[9px] text-emerald-500">
              <span>Versorgung</span>
              <span>{coverage.toFixed(0)}%</span>
            </div>
            <div className="progress-track h-1.5">
              <div
                className={coverage < 40 ? 'progress-fill warn' : 'progress-fill'}
                style={{ width: `${coverage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card border-rose-900/40 p-4">
        <h3 className="font-display font-bold text-rose-200">Schwarzmarkt (Bestand)</h3>
        <p className="mt-1 text-xs text-emerald-200/60">
          Ware → krumme Kanäle. StA aktuell {verdacht.toFixed(0)} %. Compliance (Schreddern,
          Schweigegeld, Audit, Quittung) sitzt in der Zentrale beim PR-Büro.
          {net ? ' · Schwarzmarkt-Netz aktiv.' : ''}
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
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
                disabled={stock < STREET_SALE.minGrams || cdLeft('street') > 0}
                onClick={() => streetSell(sellG)}
              >
                {cdLeft('street') > 0
                  ? `CD ${(cdLeft('street') / 1000).toFixed(0)}s`
                  : 'Deal machen'}
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-emerald-900/40 bg-[#0a1210] p-3">
            <div className="font-display text-sm font-bold text-emerald-100">Vernichten</div>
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
