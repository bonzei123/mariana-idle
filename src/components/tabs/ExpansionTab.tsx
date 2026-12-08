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
  const setCscManager = useGameStore((s) => s.setCscManager)
  const setActiveCsc = useGameStore((s) => s.setActiveCsc)
  const setTab = useGameStore((s) => s.setTab)
  const rivals = useGameStore((s) => s.rivals)
  const fightRival = useGameStore((s) => s.fightRival)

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
        <div className="mt-2 flex flex-wrap gap-2">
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

      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {cscs.map((c) => {
          const assigned = npcs.find((n) => n.id === c.managerNpcId)
          const operable = clubCanOperate(c)
          const localSuitable = npcs
            .filter(
              (n) =>
                n.role !== 'vorstand' &&
                isVorstandSuitable(n) &&
                (n.assignedCscId === c.id || !n.assignedCscId),
            )
            .sort((a, b) => npcFitness(b, 'vorstand') - npcFitness(a, 'vorstand'))
          const appointCost =
            c.manager === 'player'
              ? Math.floor(RATES.cscLoyalCost * 0.5)
              : RATES.cscLoyalCost
          const canAppoint =
            (c.manager === 'player' || c.manager === 'none') && localSuitable.length > 0
          return (
            <div
              key={c.id}
              className={`card p-3 ${c.id === activeCscId ? 'border-emerald-600/60' : 'border-emerald-900/40'}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-display font-bold text-emerald-100">{c.name}</div>
                  <div className="text-[10px] text-emerald-600">{c.region}</div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost text-[10px] px-2 py-1"
                  onClick={() => setActiveCsc(c.id)}
                >
                  Fokus
                </button>
              </div>
              <div className="mt-2 text-xs text-emerald-200/70">
                Mitglieder: {c.members.toLocaleString('de-DE')}/{MAX_MEMBERS_PER_CSC} · NPCs{' '}
                {
                  npcs.filter(
                    (n) => n.role !== 'vorstand' && n.assignedCscId === c.id,
                  ).length
                }
                /{staffSlotsForMembers(c.members, rosterSkillExtraSlots(shadyOwned))}
                {c.manager === 'loyal' || c.manager === 'ki'
                  ? ' · Vorstand managt'
                  : ''}
              </div>
              <div className="mt-1 space-y-0.5 text-xs">
                {c.manager === 'player' && (
                  <div className="text-emerald-300">
                    Leitung: du. Vorstand lohnt: mehr passives Wachstum, Auto-Personal,
                    Siphon (hohe Linientreue), +Vertrauen/Mon – du tippst Akquise trotzdem.
                  </div>
                )}
                {c.hasStrohmann && <div className="text-purple-300">Strohmann aktiv</div>}
                {c.manager === 'loyal' && assigned && (
                  <div className="text-pink-300">
                    Vorstand: {assigned.name} (L{assigned.linientreue}/I{assigned.geistig})
                  </div>
                )}
                {c.manager === 'ki' && <div className="text-sky-300">KI-Agent</div>}
                {c.manager === 'none' && (
                  <div className="text-amber-300">Ohne Leitung – kein Wachstum</div>
                )}
                {operable && c.manager !== 'player' && (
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
                  onClick={() => setCscManager(c.id, 'loyal', localSuitable[0].id)}
                  title={`${localSuitable[0].name} (L${localSuitable[0].linientreue})`}
                >
                  Vorstand: {localSuitable[0].name} ({formatEuro(appointCost)})
                </button>
              )}
              {(c.manager === 'player' || c.manager === 'none') &&
                localSuitable.length === 0 && (
                  <p className="mt-2 text-[10px] text-amber-200/80">
                    Kein geeigneter NPC (Linientreue ≥ {RATES.vorstandMinLinientreue} oder
                    Kandidat). Scouting → Personal.
                  </p>
                )}

              {c.manager === 'loyal' && (
                <button
                  type="button"
                  className="btn btn-ghost mt-2 w-full text-xs"
                  onClick={() =>
                    setCscManager(
                      c.id,
                      c.id === 'csc-starter' ? ('player' as CscManager) : ('none' as CscManager),
                    )
                  }
                >
                  {c.id === 'csc-starter' ? 'Leitung selbst übernehmen' : 'Vorstand ablösen'}
                </button>
              )}

              {c.manager !== 'player' && !c.hasStrohmann && (
                <button
                  type="button"
                  className="btn btn-haze mt-3 w-full text-xs"
                  disabled={
                    !strohmannReady ||
                    (privatVermoegen < RATES.strohmannCost && vereinKasse < RATES.strohmannCost)
                  }
                  onClick={() => hireStrohmann(c.id)}
                >
                  Strohmann ({formatEuro(RATES.strohmannCost)})
                </button>
              )}

              {c.manager !== 'loyal' && kiReady && (
                <button
                  type="button"
                  className="btn btn-haze mt-2 w-full text-xs"
                  disabled={
                    c.manager === 'ki' ||
                    (privatVermoegen < RATES.cscKiCost && vereinKasse < RATES.cscKiCost)
                  }
                  onClick={() => setCscManager(c.id, 'ki' as CscManager)}
                >
                  KI-Fallback ({formatEuro(RATES.cscKiCost)})
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
