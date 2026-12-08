import { useMemo, useState } from 'react'
import {
  MAX_MEMBERS_PER_CSC,
  MAX_VEREINE,
  RATES,
  UI_COPY,
  branchFoundKiCost,
  formatEuro,
  type CscManager,
} from '../../data/gameConfig'
import { LabelWithHelp } from '../HelpHint'
import { isVorstandKandidat, isVorstandSuitable, npcFitness } from '../../data/npcConfig'
import { RIVAL_RATES } from '../../data/systemsConfig'
import {
  rosterSkillExtraSlots,
  staffSlotsForMembers,
  useGameStore,
} from '../../store/gameStore'
import { clubCanOperate } from '../../store/vereinLogic'
import { SectionTitle } from '../SectionTitle'

type ClubFilter = 'all' | 'needs_strohmann' | 'no_lead' | 'active'

function managerLabel(manager: CscManager): string {
  if (manager === 'player') return 'du'
  if (manager === 'ki') return 'KI'
  if (manager === 'loyal') return 'Vorstand'
  return 'ohne'
}

export function ExpansionTab() {
  const cscs = useGameStore((s) => s.cscs)
  const npcs = useGameStore((s) => s.npcs)
  const strukturPunkte = useGameStore((s) => s.strukturPunkte)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const activeCscId = useGameStore((s) => s.activeCscId)
  const foundBranch = useGameStore((s) => s.foundBranch)
  const hireStrohmann = useGameStore((s) => s.hireStrohmann)
  const hireAllStrohmaenner = useGameStore((s) => s.hireAllStrohmaenner)
  const setCscManager = useGameStore((s) => s.setCscManager)
  const setActiveCsc = useGameStore((s) => s.setActiveCsc)
  const setTab = useGameStore((s) => s.setTab)
  const rivals = useGameStore((s) => s.rivals)
  const fightRival = useGameStore((s) => s.fightRival)

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<ClubFilter>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const kandidaten = npcs
    .filter((n) => n.role === 'idle' && isVorstandKandidat(n))
    .sort((a, b) => npcFitness(b, 'vorstand') - npcFitness(a, 'vorstand'))

  const kiCost = branchFoundKiCost(cscs.length)
  const canFoundKandidat =
    cscs.length < MAX_VEREINE &&
    vereinKasse >= RATES.branchFoundCost &&
    strukturPunkte >= RATES.branchStrukturCost &&
    kandidaten.length > 0
  const canFoundKi =
    cscs.length < MAX_VEREINE &&
    vereinKasse >= kiCost &&
    strukturPunkte >= RATES.branchStrukturCostKi

  const foundBlockReason =
    cscs.length >= MAX_VEREINE
      ? 'Maximum erreicht'
      : kandidaten.length === 0
        ? 'Kein freier Vorstandskandidat – alternativ KI-Gründung (teuer)'
        : vereinKasse < RATES.branchFoundCost
          ? `Kasse zu knapp (braucht ${formatEuro(RATES.branchFoundCost)})`
          : strukturPunkte < RATES.branchStrukturCost
            ? `Struktur-Punkte fehlen (${strukturPunkte}/${RATES.branchStrukturCost})`
            : undefined

  const kiBlockReason =
    cscs.length >= MAX_VEREINE
      ? 'Maximum erreicht'
      : vereinKasse < kiCost
        ? `Kasse zu knapp (braucht ${formatEuro(kiCost)})`
        : strukturPunkte < RATES.branchStrukturCostKi
          ? `SP fehlen (${strukturPunkte}/${RATES.branchStrukturCostKi})`
          : undefined

  const strohmannReady =
    shadyOwned.includes('strohmann_skill') || shadyOwned.includes('kontovollmacht')
  const kiReady = shadyOwned.includes('lead_ki_core')

  const needsStrohmann = cscs.filter((c) => c.manager !== 'player' && !c.hasStrohmann)
  const noLead = cscs.filter((c) => !clubCanOperate(c))
  const withStrohmann = cscs.filter((c) => c.hasStrohmann).length
  const bulkBudget = privatVermoegen + vereinKasse
  const bulkAffordable = Math.min(
    needsStrohmann.length,
    Math.floor(bulkBudget / RATES.strohmannCost),
  )
  const bulkCost = bulkAffordable * RATES.strohmannCost

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return cscs.filter((c) => {
      if (filter === 'needs_strohmann' && (c.hasStrohmann || c.manager === 'player')) return false
      if (filter === 'no_lead' && clubCanOperate(c)) return false
      if (filter === 'active' && c.id !== activeCscId) return false
      if (!q) return true
      return (
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.cityId.toLowerCase().includes(q)
      )
    })
  }, [cscs, filter, query, activeCscId])

  const selected =
    cscs.find((c) => c.id === (selectedId ?? activeCscId)) ?? filtered[0] ?? cscs[0]

  const assigned = selected
    ? npcs.find((n) => n.id === selected.managerNpcId)
    : undefined
  const operable = selected ? clubCanOperate(selected) : false
  const localSuitable = selected
    ? npcs
        .filter(
          (n) =>
            n.role !== 'vorstand' &&
            isVorstandSuitable(n) &&
            (n.assignedCscId === selected.id || !n.assignedCscId),
        )
        .sort((a, b) => npcFitness(b, 'vorstand') - npcFitness(a, 'vorstand'))
    : []
  const appointCost =
    selected?.manager === 'player'
      ? Math.floor(RATES.cscLoyalCost * 0.5)
      : RATES.cscLoyalCost
  const canAppoint =
    !!selected &&
    (selected.manager === 'player' || selected.manager === 'none') &&
    localSuitable.length > 0

  const filterBtns: { id: ClubFilter; label: string; count?: number }[] = [
    { id: 'all', label: 'Alle', count: cscs.length },
    { id: 'needs_strohmann', label: 'Ohne Strohmann', count: needsStrohmann.length },
    { id: 'no_lead', label: 'Ohne Leitung', count: noLead.length },
    { id: 'active', label: 'Fokus' },
  ]

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <SectionTitle
          as="h2"
          title={`CSCs · bis ${MAX_VEREINE}`}
          help={`${UI_COPY.strukturHelp} Gründung mit Vorstandskandidat (günstig) oder teurer KI-Filiale ohne Kandidat. „Vorstand einsetzen“ an bestehendem Club ≠ neuer CSC.`}
        />
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded border border-emerald-800 px-2 py-1 text-emerald-200">
            {cscs.length}/{MAX_VEREINE}
          </span>
          <span className="rounded border border-purple-800 px-2 py-1 text-purple-200">
            Strohmann {withStrohmann}/{cscs.length}
          </span>
          <span className="rounded border border-pink-800 px-2 py-1 text-pink-300">
            Vorstandskandidaten frei: {kandidaten.length}
          </span>
          <span className="inline-flex items-center gap-1 rounded border border-emerald-800 px-2 py-1">
            <LabelWithHelp help={UI_COPY.strukturHelp}>
              SP: {strukturPunkte}
            </LabelWithHelp>
          </span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            className="btn btn-primary flex min-h-[4.5rem] flex-col items-stretch gap-1 px-3 py-3 text-left"
            disabled={!canFoundKandidat}
            onClick={() => foundBranch('kandidat')}
            title={foundBlockReason}
          >
            <span className="font-display text-sm font-bold">Mit Vorstandskandidat</span>
            <span className="text-[10px] leading-snug text-emerald-100/80">
              {formatEuro(RATES.branchFoundCost)} Kasse · {RATES.branchStrukturCost} SP
            </span>
            <span className="text-[10px] font-semibold text-lime-200">
              {canFoundKandidat ? '▶ CSC gründen' : 'Nicht bereit'}
            </span>
          </button>
          <button
            type="button"
            className="btn flex min-h-[4.5rem] flex-col items-stretch gap-1 border border-sky-700/60 bg-sky-950/40 px-3 py-3 text-left text-sky-100 hover:bg-sky-900/50"
            disabled={!canFoundKi}
            onClick={() => foundBranch('ki')}
            title={kiBlockReason}
          >
            <span className="font-display text-sm font-bold text-sky-100">
              KI-Filiale (ohne Kandidat)
            </span>
            <span className="text-[10px] leading-snug text-sky-200/75">
              {formatEuro(kiCost)} Kasse · {RATES.branchStrukturCostKi} SP · StA +
              {RATES.branchFoundKiVerdacht}
            </span>
            <span className="text-[10px] font-semibold text-sky-200">
              {canFoundKi ? '▶ Teuer gründen' : 'Nicht bereit'}
            </span>
          </button>
        </div>
        {foundBlockReason && !canFoundKandidat && (
          <p className="mt-2 text-[11px] text-amber-200/80">{foundBlockReason}</p>
        )}
        {kiBlockReason && !canFoundKi && (
          <p className="mt-1 text-[11px] text-sky-200/70">{kiBlockReason}</p>
        )}
        {kandidaten.length > 0 && (
          <p className="mt-2 text-[11px] text-pink-200/70">
            Nächster Kandidat: {kandidaten[0].name} (L{kandidaten[0].linientreue}/G
            {kandidaten[0].geistig})
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-haze text-xs"
            disabled={!strohmannReady || bulkAffordable <= 0}
            onClick={() => hireAllStrohmaenner()}
            title={
              !strohmannReady
                ? 'Skill Strohmann-Netz nötig'
                : needsStrohmann.length === 0
                  ? 'Nichts offen'
                  : `${bulkAffordable} von ${needsStrohmann.length} · ${formatEuro(bulkCost)}`
            }
          >
            Alle Strohmänner
            {needsStrohmann.length > 0
              ? ` (${bulkAffordable}/${needsStrohmann.length} · ${formatEuro(bulkCost)})`
              : ''}
          </button>
          <button
            type="button"
            className="btn btn-gold text-xs"
            onClick={() => setTab('shady')}
          >
            Zum Skilltree
          </button>
          <button
            type="button"
            className="btn btn-ghost text-xs"
            onClick={() => setTab('personal')}
          >
            Zum Personal
          </button>
        </div>
      </div>

      {rivals.length > 0 && (
        <div className="card border-rose-900/40 p-4">
          <h3 className="font-display font-bold text-rose-200">Rivalen</h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {rivals.map((r) => (
              <div key={r.id} className="rounded border border-rose-900/40 bg-[#120a0a] p-2 text-xs">
                <div className="font-display text-rose-100">{r.name}</div>
                <div className="text-rose-200/60">
                  {r.cityHint} · Power {r.power}
                </div>
                <button
                  type="button"
                  className="btn btn-danger mt-2 w-full text-[10px]"
                  disabled={
                    vereinKasse < RIVAL_RATES.fightCost &&
                    privatVermoegen < RIVAL_RATES.fightCost
                  }
                  onClick={() => fightRival(r.id)}
                >
                  Abwerbung zurück ({formatEuro(RIVAL_RATES.fightCost)})
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.95fr)]">
        <div className="card flex min-h-0 flex-col p-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="CSC suchen…"
              className="min-w-[10rem] flex-1 rounded border border-emerald-900/50 bg-[#0a1210] px-2.5 py-1.5 text-xs text-emerald-100 outline-none placeholder:text-emerald-700 focus:border-emerald-600"
            />
            <span className="text-[10px] text-emerald-600">
              {filtered.length}/{cscs.length}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {filterBtns.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`rounded border px-2 py-1 text-[10px] ${
                  filter === f.id
                    ? 'border-emerald-600 bg-emerald-900/40 text-emerald-100'
                    : 'border-emerald-900/40 text-emerald-400 hover:border-emerald-700'
                }`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
                {f.count != null ? ` · ${f.count}` : ''}
              </button>
            ))}
          </div>

          <div className="mt-2 max-h-[min(52vh,28rem)] overflow-y-auto overscroll-contain rounded border border-emerald-950/80">
            {filtered.length === 0 ? (
              <p className="p-3 text-xs text-emerald-600">Keine CSCs für diesen Filter.</p>
            ) : (
              <ul className="divide-y divide-emerald-950/80">
                {filtered.map((c) => {
                  const isSel = selected?.id === c.id
                  const isFocus = c.id === activeCscId
                  const locked = !clubCanOperate(c)
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(c.id)
                          setActiveCsc(c.id)
                        }}
                        className={`flex w-full items-center gap-2 px-2.5 py-2 text-left text-xs transition ${
                          isSel
                            ? 'bg-emerald-900/45 text-emerald-50'
                            : 'hover:bg-emerald-950/50 text-emerald-200/80'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            locked
                              ? 'bg-amber-400'
                              : c.hasStrohmann
                                ? 'bg-purple-400'
                                : 'bg-emerald-500'
                          }`}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className="font-display truncate font-bold">{c.name}</span>
                            {isFocus && (
                              <span className="shrink-0 text-[9px] uppercase tracking-wide text-lime-300/80">
                                Fokus
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block truncate text-[10px] text-emerald-500">
                            {c.region} · {managerLabel(c.manager)}
                            {c.hasStrohmann ? ' · Strohmann' : ''}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-emerald-400/80">
                          {c.members.toLocaleString('de-DE')}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>

        {selected && (
          <div
            className={`card p-3 ${
              selected.id === activeCscId ? 'border-emerald-600/60' : 'border-emerald-900/40'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-display text-lg font-bold text-emerald-100">
                  {selected.name}
                </div>
                <div className="text-[10px] text-emerald-600">{selected.region}</div>
              </div>
              <button
                type="button"
                className="btn btn-ghost text-[10px] px-2 py-1"
                onClick={() => setActiveCsc(selected.id)}
              >
                Fokus
              </button>
            </div>
            <div className="mt-2 text-xs text-emerald-200/70">
              Mitglieder: {selected.members.toLocaleString('de-DE')}/{MAX_MEMBERS_PER_CSC} · NPCs{' '}
              {
                npcs.filter(
                  (n) => n.role !== 'vorstand' && n.assignedCscId === selected.id,
                ).length
              }
              /{staffSlotsForMembers(selected.members, rosterSkillExtraSlots(shadyOwned))}
              {selected.manager === 'loyal' || selected.manager === 'ki'
                ? ' · Vorstand managt'
                : ''}
            </div>
            <div className="mt-1 space-y-0.5 text-xs">
              {selected.manager === 'player' && (
                <div className="text-emerald-300">
                  Leitung: du. Vorstand lohnt: mehr passives Wachstum, Auto-Personal,
                  Siphon (hohe Linientreue), +Vertrauen/Mon – du tippst Akquise trotzdem.
                </div>
              )}
              {selected.hasStrohmann && <div className="text-purple-300">Strohmann aktiv</div>}
              {selected.manager === 'loyal' && assigned && (
                <div className="text-pink-300">
                  Vorstand: {assigned.name} (L{assigned.linientreue}/I{assigned.geistig})
                </div>
              )}
              {selected.manager === 'ki' && <div className="text-sky-300">KI-Agent</div>}
              {selected.manager === 'none' && (
                <div className="text-amber-300">Ohne Leitung – kein Wachstum</div>
              )}
              {operable && selected.manager !== 'player' && (
                <div className="text-emerald-500">Operativ</div>
              )}
            </div>

            {canAppoint && (
              <button
                type="button"
                className="btn btn-primary mt-3 w-full text-xs"
                disabled={
                  privatVermoegen < appointCost && vereinKasse + 8_000 < appointCost
                }
                onClick={() => setCscManager(selected.id, 'loyal', localSuitable[0].id)}
                title={`${localSuitable[0].name} (L${localSuitable[0].linientreue})`}
              >
                Vorstand: {localSuitable[0].name} ({formatEuro(appointCost)})
              </button>
            )}
            {(selected.manager === 'player' || selected.manager === 'none') &&
              localSuitable.length === 0 && (
                <p className="mt-2 text-[10px] text-amber-200/80">
                  Kein geeigneter NPC (Linientreue ≥ {RATES.vorstandMinLinientreue} oder
                  Kandidat). Scouting → Personal.
                </p>
              )}

            {selected.manager === 'loyal' && (
              <button
                type="button"
                className="btn btn-ghost mt-2 w-full text-xs"
                onClick={() =>
                  setCscManager(
                    selected.id,
                    selected.id === 'csc-starter'
                      ? ('player' as CscManager)
                      : ('none' as CscManager),
                  )
                }
              >
                {selected.id === 'csc-starter'
                  ? 'Leitung selbst übernehmen'
                  : 'Vorstand ablösen'}
              </button>
            )}

            {selected.manager !== 'player' && !selected.hasStrohmann && (
              <button
                type="button"
                className="btn btn-haze mt-3 w-full text-xs"
                disabled={
                  !strohmannReady ||
                  (privatVermoegen < RATES.strohmannCost &&
                    vereinKasse < RATES.strohmannCost)
                }
                onClick={() => hireStrohmann(selected.id)}
              >
                Strohmann ({formatEuro(RATES.strohmannCost)})
              </button>
            )}

            {selected.manager !== 'loyal' && kiReady && (
              <button
                type="button"
                className="btn btn-haze mt-2 w-full text-xs"
                disabled={
                  selected.manager === 'ki' ||
                  (privatVermoegen < RATES.cscKiCost && vereinKasse < RATES.cscKiCost)
                }
                onClick={() => setCscManager(selected.id, 'ki' as CscManager)}
              >
                KI-Fallback ({formatEuro(RATES.cscKiCost)})
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
