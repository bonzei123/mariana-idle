/** Alle Balance-Zahlen und Texte – einzige Quelle der Wahrheit. */

export const SAVE_VERSION = 24
export const SAVE_KEY = 'mariana-csc-tycoon-save-v1'
export const TICK_MS = 100
export const MONTH_MS = 90_000 // 90s Realzeit = 1 Spielmonat (langsamer)
/** Offline max. nachrechnen (danach harter Cut) */
export const MAX_OFFLINE_MS = 6 * 60 * 60 * 1000 // 6h
export const AUTOSAVE_MS = 10_000
export const MAX_LOG_ENTRIES = 80
/** Ein Pool: alle lokalen CSCs/Vereine, max. 180. Kein Franchise-Sonderstatus. */
export const MAX_VEREINE = 180
/** @deprecated Alias – gleiche Sache wie MAX_VEREINE */
export const MAX_ZWEIGVEREINE = MAX_VEREINE
/** @deprecated Alias – gleiche Sache wie MAX_VEREINE */
export const MAX_CSC = MAX_VEREINE
/** Hardcap Mitglieder pro einzelnem CSC */
export const MAX_MEMBERS_PER_CSC = 500
/** Imperium-Softlimit (Summe) */
export const MAX_MITGLIEDER = MAX_VEREINE * MAX_MEMBERS_PER_CSC
/** Primäres Endziel (erreichbar mit Skilltree + Imperium). */
export const GOAL_PRIVAT = 1_000_000_000
/** Ultra-Endgame-Marke mit vollem 180er-Imperium. */
export const GOAL_PRIVAT_ULTRA = 100_000_000_000
/**
 * Save-Sanierung: nur klar kaputte Compound-Explosionen kappen.
 * Muss weit über GOAL_PRIVAT / GOAL_PRIVAT_ULTRA liegen, sonst Soft-Lock.
 */
export const PRIVAT_SANITY_CAP = 1e15

export const START = {
  vereinKasse: 1_200,
  privatVermoegen: 0,
  /** Start-Mitglieder des ersten CSC */
  mitglieder: 18,
  cannabisVorrat: 0,
  vertrauen: 72,
  verdacht: 5,
  strukturPunkte: 3,
  finanzhaiLevel: 0,
  shadyLevel: 0,
  lawyerQuit: false,
} as const

export const RATES = {
  /**
   * Beiträge bewusst niedrig: Idle mit Mitgliedern allein soll nicht die Kasse füllen.
   * Echte Kohle kommt aus Ausgabe/Produktion.
   */
  mitgliedsbeitragMonat: 8,
  /** Softcap-Basis (1 CSC); skaliert über feeSoftcapMembersFor(cscCount) */
  feeSoftcapMembers: 48,
  /** Je weiterem CSC: +Volltarif-Plätze */
  feeSoftcapPerExtraCsc: 120,
  feeSoftcapMax: 30_000,
  feeOvercapMult: 0.28,
  tokenVorauszahlungProMitglied: 4,
  clickMitgliederMin: 1,
  clickMitgliederMax: 2,
  clickTokenBonus: 22,
  clickVertrauenGain: 4,
  clickStrukturGain: 1,
  /** Illegale Werbung (Akquise-Pfad): lange Intervalle */
  illegalAdIntervalMs: 18 * 60 * 1000,
  illegalAdIntervalSpamMult: 0.65,
  illegalAdIntervalFunnelMult: 0.55,
  /** Chance, dass der Auto-Akquise-Trigger wirklich feuert */
  illegalAdChance: 0.42,
  illegalAdVerdacht: 2.2,
  /** Basis-Zerfall / Spielmonat; Offline zusätzlich stark gedämpft */
  vertrauenDecayPerMonth: 0.85,
  verdachtIdlePerMonth: 0.1,
  /** Ab diesen Schwellen greifen Monatsstrafen / Krisen-Boost */
  verdachtWarnAt: 70,
  verdachtDangerAt: 85,
  verdachtRaidAt: 100,
  /** Strafen bewusst unter typischer Monatsgebühr, sonst Death-Spiral */
  verdachtDangerFineBase: 280,
  verdachtDangerFinePerPoint: 12,
  verdachtDangerMemberFrac: 0.008,
  verdachtRaidFine: 2_500,
  verdachtRaidStockFrac: 0.12,
  /** StA-Strafe max. Anteil der Monatsbeiträge (Kassenschutz) */
  verdachtFineFeeCap: 0.5,
  /** Bei knapper Kasse: leichter Verdacht-Abbau / Monat */
  verdachtEmergencyCoolAtKasse: 3_000,
  verdachtEmergencyCoolPerMonth: 1.2,
  /** Offline: max. Mitgliederverlust relativ zum Stand vor Offline */
  offlineMembersMaxLossFrac: 0.12,
  /** Günstig: Akten schreddern */
  shredCostKasse: 280,
  shredVerdachtReduce: 6,
  shredCooldownMs: 8_000,
  moldBaseChancePerMonth: 0.08,
  moldSavedVentMultiplier: 3.2,
  moldLossFractionMin: 0.35,
  moldLossFractionMax: 0.85,
  /**
   * Auto-Trimm/Ausgabe: Basen so, dass Crew+Skills mit Ernte mithalten können.
   * Ohne Personal bleibt Frühspiel klein → manuell tippen.
   */
  distributionCapacityBase: 100,
  trimCapacityBase: 110,
  /** Ohne Crew: Anteil der Basis (manuell bleibt Hauptweg) */
  trimNoCrewMult: 0.12,
  distNoCrewMult: 0.12,
  trimStaffMult: 0.48,
  trimNpcMult: 0.72,
  /** Ausgabe muss mit Abpacken mithalten können (viele NPCs/Staff) */
  distStaffMult: 0.72,
  distNpcMult: 0.92,
  /** Skill-Multis Abpacken/Ausgabe (gestapelt) */
  trimSkillCureRack: 1.55,
  trimSkillSchere: 1.28,
  trimSkillLab: 1.18,
  distSkillDesk: 1.55,
  distSkill247: 1.4,
  distSkillRetail: 1.45,
  distSkillSchere: 1.2,
  /** Extra Ausgabe-Durchsatz je weiterem CSC (Empire-Schalter) */
  distPerExtraCsc: 0.08,
  unpaidMemberFraction: 0.18,
  /** Basis-Ernte: Keller zweistellig, Hallen skalieren weiter nach oben */
  yieldMult: 0.85,
  growSpeedMult: 0.55,
  /**
   * Cluster-Zellen: nicht linear ×Zellen (sonst Bunker×5 = 100kg+).
   * Effektive Fläche = 1 + (Zellen−1) × Faktor.
   */
  clusterYieldPerExtraCell: 0.22,
  /** Max. Empire-Zuschlag für Hallen (additiv auf 1.0). */
  hallEmpireYieldCap: 0.55,
  /** Harte Deckelung pro Ernte-Event (g) – Pipeline muss mithalten können. */
  maxHarvestPerRoomCycleG: 28_000,
  /**
   * Lager-/Roh-Grenzen: Basis **pro CSC**, skaliert mit Club-Anzahl.
   * (Interne Namen – UI spricht von Kellerdruck / Regalen, nicht von Caps.)
   */
  rawStockAutoHarvestSoftcapG: 2_500,
  rawStockAutoHarvestHardcapG: 22_000,
  /** Abgepackt-Puffer: Abpacken wartet, bis Ausgabe nachzieht (pro CSC) */
  trimmedPauseSoftcapG: 8_000,
  trimmedPauseHardcapG: 18_000,
  cureBacklogSoftcapG: 4_000,
  cureCatchupMaxBatches: 10,
  dispenseBacklogFromG: 4_000,
  dispenseCatchupMaxBatches: 16,
  /** Auto-Loop: Abpacken/Ausgabe (Ausgabe nicht langsamer hardcappen) */
  autoHarvestCooldownMs: 24_000,
  autoCureCooldownMs: 11_000,
  autoDispenseCooldownMs: 12_000,
  /** Offline: Ernte-Ertrag zusätzlich dämpfen (Monate = elapsed/MONTH_MS) */
  offlineGrowFullMonths: 1,
  offlineGrowMidMonths: 6,
  offlineGrowEarlyMult: 0.45,
  offlineGrowMidMult: 0.22,
  offlineGrowLateMult: 0.1,
  /** Komfortables Lager pro CSC (10 kg); darüber Miete/Verderb */
  lagerSoftcapG: 10_000,
  lagerCostPerGramMonat: 0.12,
  lagerSpoilFracMonat: 0.07,
  /**
   * Offline: Beiträge dämpfen (kein Overnight-Mio.), Ausgaben folgen derselben Kurve.
   * Sonst: Löhne/Miete voll × gedämpfte Fees = AFK-Insolvenz.
   */
  offlineFullFeeMonths: 10,
  offlineMidFeeMonths: 30,
  offlineMidFeeMult: 0.4,
  offlineLateFeeMult: 0.15,
  /** Offline darf eine grüne Kasse nicht ins Minus drücken */
  offlineKasseNoNewDebt: true,
  /** Max. Vertrauensverlust über eine Offline-Session (Punkte) */
  offlineTrustMaxLoss: 12,
  crisisCheckEveryMs: 90_000,
  crisisChance: 0.28,
  prestigeMinPrivat: 50_000,
  prestigeMultiplierPerLevel: 0.08,
  consultantSiphonRate: 0.045,
  immobilienMultiplier: 1.6,
  softwareFeePerZweig: 120,
  /** KnospenDoc Telemedizin: „Plattformgebühr“ pro zahlendem Mitglied → Privat */
  knospendocFeePerMember: 1.85,
  /** Europa-Standard™-Siegel: monatliche Zertifizierungsgebühr */
  europaStandardFeePerMember: 0.55,
  /** ADAC-für-Cannabis / GrünPannenhilfe: Mitgliederschutz-Abo */
  cannabisAdacFeePerMember: 0.95,
  /** Einnahme pro ausgegebenem Gramm (Hauptgeldquelle neben knappen Beiträgen) */
  distributeEuroPerGram: 12,
  /** Schulden-Deckel; darunter greift Notbetrieb */
  kasseHardFloor: -20_000,
  kasseSoftDebt: -1,
  /** Siphon lässt Reserve in der Kasse (Verein kann Upgrades sammeln) */
  kasseSiphonReserve: 12_000,
  /** Max. Anteil der positiven Kasse (über Reserve), der abgeschöpft wird */
  siphonHardCap: 0.28,
  /**
   * Shady-Punkte → Vereinskasse: +X % €/g Ausgabe (kein Direkt-Privat).
   * Privat kommt weiter über Siphon/Holding – und die brauchen ein CSC-Netz.
   */
  shadyLevelEuroPerGPct: 0.01,
  /**
   * Mid/Late-Moneysink: „Betriebsprüfungs-Rücklage“ nur vom Monats-Privatgewinn
   * (nie Substanz/Bestand). Frühes Spiel unter StartAt unberührt.
   */
  privatAuditStartAt: 250_000,
  privatAuditBaseRate: 0.0008,
  privatAuditPerMillion: 0.00025,
  privatAuditCapRate: 0.004,
  /** Anteil des Monatsgewinns, den die Rücklage max. abzweigen darf */
  privatAuditMaxShareOfGain: 0.28,
  /** Privat-%-Zinsen: weich, Softcap gegen Overnight-Explosion */
  offshoreGrowthRate: 0.008,
  maltaVaultGrowthRate: 0.005,
  privatCompoundSoftcap: 2_000_000,
  privatCompoundTail: 0.04,
  inkassoFeePerMember: 12,
  lawyerVerdachtReduction: 10,
  lawyerCostPerMonth: 1_800,
  defenseLawyerCost: 15_000,
  branchFoundCost: 12_000,
  /** SP-Kosten für neuen CSC (mit Vorstandskandidat) */
  branchStrukturCost: 8,
  /** KI-Gründung ohne Kandidat: ~1 Mio. Vereinskasse + SP + StA. */
  branchFoundCostKi: 1_000_000,
  branchStrukturCostKi: 12,
  branchFoundKiVerdacht: 5.5,
  /** Manuell Satzung: +SP */
  satzungStrukturGain: 1,
  /** Bonus-SP beim Claim eines Meilensteins */
  milestoneStrukturGain: 1,
  strohmannCost: 3_500,
  strohmannSiphonRate: 0.02,
  /** Chance beim Scout auf Trait „Vorstandskandidat“ (Basis, skaliert mit CSC-Anzahl). */
  /** Seltenes Trait nur für neuen CSC – nicht dasselbe wie „Vorstand einsetzen“. */
  vorstandKandidatChance: 0.09,
  /** +14 % relative Chance je weiterem CSC (gedeckelt). */
  vorstandKandidatPerExtraCsc: 0.14,
  vorstandKandidatChanceCap: 0.48,
  /** Akquise: je Club mehr Beitritte / mehr Hits. */
  akquiseMembersPerExtraCsc: 0.45,
  akquiseHitEveryNCscs: 5,
  akquiseFivePerExtraCsc: 0.02,
  akquiseFiveChanceCap: 0.55,
  akquiseCooldownPerExtraCsc: 0.03,
  /** Scout: mehr Funde und etwas schnelleres Passiv-Intervall mit Empire. */
  scoutBatchEveryNCscs: 4,
  scoutBatchMaxEmpire: 4,
  scoutIntervalPerExtraCsc: 0.04,
  /** @deprecated Nur Historie – Live-Gründung nutzt branchFoundCost */
  cscUnlockPrivat: 250_000,
  /** @deprecated Siehe branchFoundCost */
  cscBaseFoundCost: 120_000,
  /** @deprecated */
  cscFoundCostScale: 1.12,
  cscStrukturCost: 12,
  cscBaseMembers: 25,
  /** Netzwerk-Lizenz (Skill): Extra-Wachstum */
  networkPassiveBonus: 1,
  cscLoyalCost: 12_000,
  cscKiCost: 55_000,
  /** @deprecated Ehrenamt – Löhne nur über STAFF/KI in settleMonth */
  cscLoyalWageMonat: 1_800,
  cscKiWageMonat: 3_200,
  cscLoyalSiphon: 0.03,
  cscKiSiphon: 0.04,
  /** Neuer CSC startet klein */
  branchStartMembers: 6,
  cscLoyalTrustBonus: 0.8,
  cscKiVerdachtMonat: 0.35,
  cscPassiveMembersLoyal: 2,
  cscPassiveMembersKi: 2,
  cscPassiveMembersNone: 0,
  /** Passives HQ-ähnliches Wachstum am Starter-CSC (player) */
  cscPassiveMembersPlayer: 1,
  /** Malta Members Holding */
  maltaFeePerMemberMonat: 2.2,
  maltaTrustBonusMonat: 1.2,
  maltaSiphonBonus: 0.03,
  /** Mitglieder-Scout / NPCs – nach Freischaltung nur noch passiv */
  scoutUnlockCost: 8_500,
  scoutUnlockMinMitglieder: 28,
  scoutIntervalMs: 5 * 60 * 1000,
  /** Manuelles Scouting (Tier 0) – langer CD, bricht Hardlock vor Expansion */
  manualScoutCooldownMs: 10 * 60 * 1000,
  /** Manuell: etwas höhere Trefferchance als Passiv-Basis */
  manualScoutChance: 0.72,
  /** scout_tempo: Intervall-Multiplikator */
  scoutTempoMult: 0.65,
  /** scout_radar: Chance- und Kandidaten-Boost */
  scoutRadarChanceMult: 1.4,
  scoutRadarKandidatMult: 1.75,
  /** Chance, dass ein Intervall wirklich jemanden findet */
  scoutPassiveChance: 0.48,
  scoutBatchMin: 1,
  scoutBatchMax: 1,
  /** Soft-Cap Fallback; echte Cap = Summe der CSC-Slots */
  npcMaxRoster: 80,
  /** @deprecated NPCs sind Ehrenamt (wageMult 0) – nur Scheinverträge zahlen */
  npcWageBase: 220,
  /** Mitarbeiter-Slots pro CSC: Basis + je X Mitglieder ein Slot */
  staffSlotsBase: 1,
  staffSlotsPerMembers: 28,
  staffSlotsMaxPerCsc: 10,
  /**
   * Wegschicken: kein Geld (Ehrenamt) – nur Gerede (StA) und Trust-Tick.
   */
  scoutDismissTrustHit: 1.5,
  scoutDismissVerdachtHit: 1.5,
  vorstandMinLinientreue: 40,
  vorstandMaxGeistigIdeal: 55,
  /** Manuelle Frühspiel-Pipeline */
  manualHarvestMinProgress: 0.92,
  /** Manuelle Cure-Charge (Batch, nicht Spam-Klick) */
  manualTrimBaseG: 68,
  manualTrimPerStaff: 18,
  manualTrimPerNpc: 26,
  manualCureDurationMs: 8_500,
  /** Manuelle Ausgabe-Schicht */
  manualDispenseBaseG: 55,
  manualDispensePerStaff: 15,
  manualDispensePerNpc: 24,
  manualDispenseDurationMs: 9_500,
  /** @deprecated kurze CDs – durch Pipeline-Jobs ersetzt */
  manualTrimCooldownMs: 2_800,
  manualDispenseCooldownMs: 3_200,
  /** Bedarf/Mitglied: erreichbar mit Personal, ohne bleibt Vertrauen unter Druck */
  memberDemandGramsPerMonth: 0.7,
} as const

export const UI_COPY = {
  title: 'Mariana CSC Tycoon',
  subtitle: 'Das Firmengeflecht',
  vereinName: 'Mariana Gesamtverein',
  kasseLabel: 'Vereinskasse',
  privatLabel: 'Privatvermögen',
  vorratLabel: 'Cannabis-Vorrat',
  vertrauenLabel: 'Mitglieder-Vertrauen',
  verdachtLabel: 'StA-Verdacht',
  strukturLabel: 'Struktur-Punkte (SP)',
  strukturHelp:
    'SP = bürokratische „Reife“ des Gesamtvereins (Organigramm, Satzungsfolien, Schein-Audits). Kein Geld. Brauchst du vor allem zum Gründen neuer CSCs (aktuell 8 SP pro Filiale). Verdienen: Satzung tippen, Schein-Audit, monatliche Pflege, Notar-Bot-Skill, Meilensteine.',
  tickerTitle: 'Stammtisch & Konto-Log',
  offlineTitle: 'Offline-Abrechnung',
  offlineBody:
    'Der Gesamtverein hat weitergerechnet: Beiträge, Grow, Filialen und Abschöpfung – hier die Übersicht.',
  prestigeTitle: 'Absetzen & Neustart',
  prestigeBody:
    'Der Druck wird zu groß. Sichere dein Offshore-Privatvermögen und starte mit permanenten Finanzhai-Multiplikatoren neu.',
  exportOk: 'Save als JSON exportiert.',
  importOk: 'Save importiert.',
  importFail: 'Import fehlgeschlagen – Datei ungültig.',
  goalLabel: 'Ziel: Privatvermögen',
  cscLabel: 'CSC-Imperium',
  victoryTitle: 'Imperium erreicht',
  victoryBody:
    '1 Milliarde Privatvermögen. Offiziell „gemeinnützig“, inoffiziell flächendeckend. Das Firmengeflecht hat das Ziel geschafft.',
  completionistTitle: 'Alle Pokale',
  completionistBody:
    'Jedes Achievement ist drin. Von Kilokeller bis Imperium – die Vitrine ist voll, die Folie sagt „weiter skalieren“.',
} as const

export const SUBTITLE_POOL = [
  'Das Firmengeflecht',
  'Transparenzsimulator 2026',
  'ADAC für Cannabis, aber als Businessmodell',
  'Alpha und Omega der Satzungsakrobatik',
  'Europa-Standard™ aus der PowerPoint',
  'Tokens sind kein Geld. Wirklich nicht.',
  'Q3 kommt. Welches Q3? Ja.',
  'Community first, Kasse second, Privat first',
  '180×500 bleibt nur eine kleine Vision',
  'Rundmail in Freigabe seit 14 Monaten',
  'Bitte kurz stummschalten, der Anwalt spricht',
  'Northdata sagt mehr als die Folie',
  'Abgabeschalter „kein Verkauf“, klar',
  'Satzung final_v7_wirklich_final.pdf',
  'Transparenz folgt nach dem nächsten Stammtisch',
  'Mitglieder glücklich, Excel nervös',
  'Valletta grüßt, Göttingen zahlt',
  'KnospenDoc regelt, Ethik später',
  'Die Mai-Kontoauszüge sind fast da',
  'Ein Ökosystem aus Darlehen und Hoffnung',
  'Wozu Intelligenz, wenn sie auch künstlich sein kann?',
  'Passwort verlegt, Governance gefunden',
  'Audioarchiv ist die neue Verfassung',
  'Satzung gelesen, trotzdem überrascht',
  'Worms fragt: Wer entscheidet hier eigentlich?',
  'Mediation ist gebucht, Eskalation bleibt',
  'Kurze Straße links, Staufi rechts, Zuständigkeit unklar',
  'Stimmkarte abgegeben, Protokoll folgt später',
  'interne-orga-final_v12 diesmal wirklich final',
  'Finanzaufsicht im Kalender, Klarheit im Exil',
  'Vorstand sagt ja, Register sagt vielleicht',
  'Wenn der Stammtisch länger ist als das Protokoll',
  'Aufnahmestopp aktiv, Zahlungslink weiterhin aktiv',
  'Mahnung ist nur der letzte erste Schritt',
  'Inkasso any% Speedrun (Glitchless)',
  'Erste Zahlung = Mitglied, erste Ernte = irgendwann',
  '18.000 Mitglieder, 1 Gramm später',
  'Lizenz im Newsletter, Abgabe im Konjunktiv',
  'App eingestampft, Folien weiterentwickelt',
  'Kündigung gelesen, Beitrag bleibt motiviert',
  'No-Go laut Verband, Go-Go im Mahnwesen',
  'Leasingfahrzeug gefunden, Transparenz vermisst',
  'Mindestbeitrag, Maximaldrama',
  'Dachverband first, Lokalclub maybe',
  'Gerichtsfest formuliert, praxisfern serviert',
  'Linientreue > Intelligenz, und das ist Absicht',
  'Mute-Button ist die neue Gewaltenteilung',
  'Führerprinzip light: „Ich entscheide, ihr klatscht“',
  'Gleichschaltung per Discord-Rollen',
  'Kritik ist Verrat, Applaus ist Kompetenz',
  'Braune Folie, grüne Caps, gleiche Rhetorik',
  'Einheit, Disziplin, Jahresbeitrag',
  'Wer fragt, fliegt. Wer zahlt, bleibt',
  'Autokratie mit Vereinsstempel',
] as const

export function randomSubtitle(): string {
  return SUBTITLE_POOL[Math.floor(Math.random() * SUBTITLE_POOL.length)] ?? UI_COPY.subtitle
}

export type TabId =
  | 'vorstand'
  | 'anbau'
  | 'ernte'
  | 'personal'
  | 'shady'
  | 'expansion'
  | 'achievements'

export const TABS: {
  id: TabId
  label: string
  short: string
  unlockAtMitglieder: number
}[] = [
  { id: 'vorstand', label: 'Zentrale', short: 'Zentrale', unlockAtMitglieder: 0 },
  { id: 'anbau', label: 'Anbau', short: 'Anbau', unlockAtMitglieder: 25 },
  { id: 'ernte', label: 'Abpacken · Ausgabe', short: 'Abgabe', unlockAtMitglieder: 40 },
  { id: 'personal', label: 'Team', short: 'Team', unlockAtMitglieder: 80 },
  /** Scouting erst später per Skill; Tab öffnet den Tree */
  { id: 'shady', label: 'Skills', short: 'Skills', unlockAtMitglieder: 120 },
  /** Mehrere CSCs erst ab 500 Imperiums-Mitgliedern */
  { id: 'expansion', label: 'CSCs', short: 'CSCs', unlockAtMitglieder: 500 },
  /** Immer offen – fest im Menü, kein Unlock-Gate */
  { id: 'achievements', label: 'Pokale', short: 'Pokale', unlockAtMitglieder: 0 },
]

/**
 * Skilltree-Tiers nach Imperiums-Mitgliedern.
 * Tier 0 mit Skills-Tab; danach ~1000er-Schritte → man braucht mehrere CSCs.
 */
export const SKILL_TIER_UNLOCK_AT = [120, 1000, 2000, 3000, 4000, 5000, 6000] as const

export function skillTierUnlockAt(tier: number): number {
  const idx = Math.max(0, Math.min(SKILL_TIER_UNLOCK_AT.length - 1, Math.floor(tier)))
  return SKILL_TIER_UNLOCK_AT[idx] ?? 120 + tier * 1000
}

/** Einzig aktiver Klick: Mitglieder-Akquise (Zufalls-CSC). */
export const CLICK_ACTIONS = {
  werbung: {
    id: 'werbung',
    label: 'Mitglieder-Akquise',
    description:
      'Einziger manueller Klick. Findet 1–2 Mitglieder zufällig für einen deiner CSCs + Token in die Gesamtvereins-Kasse.',
    cooldownMs: 3_600,
  },
  stammtisch: {
    id: 'stammtisch',
    label: 'Video-Stammtisch',
    description:
      'Manuell Vertrauen aufbauen. Mikrofon aus, Applaus an. Später übernimmt Auto-Stammtisch im Skilltree.',
    cooldownMs: 14_000,
  },
  satzung: {
    id: 'satzung',
    label: 'Satzung umformulieren',
    description:
      'Manuell +1 Struktur-Punkt. Bürokratie als Idle-Klick – später übernimmt der Notar-Bot.',
    cooldownMs: 16_000,
  },
} as const

/** Automations-Raten (pro Spielmonat), wenn Upgrades gekauft. */
export const AUTO_OFFICE = {
  stammtischTrustPerMonth: 3.2,
  /** Mit Skill Notar-Bot */
  satzungStrukturPerMonth: 1,
  /** Immer: leichte Organigramm-Pflege / Monat (ohne Skill) */
  strukturPassivePerMonth: 1,
} as const

export interface MilestoneDef {
  id: string
  atMitglieder: number
  label: string
  reward: string
  /** Permanenter Buff-Text */
  buffLabel: string
  /** Beitrag-Multiplikator additiv, z.B. 0.03 = +3% */
  incomeBonus?: number
  /** Siphon additiv */
  siphonBonus?: number
  /** Grow-Geschwindigkeit additiv */
  growBonus?: number
  /** Verdacht-Idle multiplikativ */
  verdachtMult?: number
}

export const MILESTONES: MilestoneDef[] = [
  {
    id: 'm25',
    atMitglieder: 25,
    label: 'Anbaustelle freigeschaltet',
    reward: 'grow',
    buffLabel: '+2 % Grow-Tempo',
    growBonus: 0.02,
  },
  {
    id: 'm40',
    atMitglieder: 40,
    label: 'Abpacken & Ausgabe freigeschaltet',
    reward: 'harvest',
    buffLabel: '+2 % Beiträge',
    incomeBonus: 0.02,
  },
  {
    id: 'm60',
    atMitglieder: 60,
    label: 'Vereinsabend (Aktion)',
    reward: 'vereinsabend',
    buffLabel: '+1 % Beiträge · Aktion Vereinsabend',
    incomeBonus: 0.01,
  },
  {
    id: 'm80',
    atMitglieder: 80,
    label: 'Team & Schein-Verträge',
    reward: 'staff',
    buffLabel: '+2 % Beiträge',
    incomeBonus: 0.02,
  },
  {
    id: 'm120',
    atMitglieder: 120,
    label: 'Skills / Firmengeflecht',
    reward: 'shady',
    buffLabel: '+1 % Siphon',
    siphonBonus: 0.01,
  },
  {
    id: 'm200',
    atMitglieder: 200,
    label: 'Mitgliederversammlung (Aktion)',
    reward: 'mv',
    buffLabel: '+1 % Beiträge · Aktion MV',
    incomeBonus: 0.01,
  },
  {
    id: 'm500',
    atMitglieder: 500,
    label: 'CSC-Expansion freigeschaltet',
    reward: 'expansion',
    buffLabel: '+2 % Beiträge',
    incomeBonus: 0.02,
  },
  {
    id: 'm750',
    atMitglieder: 750,
    label: 'Behördengang (Aktion)',
    reward: 'behoerde',
    buffLabel: 'Verdacht-Idle ×0.95 · Aktion Behördengang',
    verdachtMult: 0.95,
  },
  {
    id: 'm1000',
    atMitglieder: 1_000,
    label: 'Passiv-Scout & Skill-Tier I',
    reward: 'scout_era',
    buffLabel: '+3 % Beiträge · +2 % Grow',
    incomeBonus: 0.03,
    growBonus: 0.02,
  },
  {
    id: 'm1500',
    atMitglieder: 1_500,
    label: 'Netzwerktreffen (Aktion)',
    reward: 'netzwerk',
    buffLabel: '+2 % Grow · Aktion Netzwerktreffen (ab 2 CSCs)',
    growBonus: 0.02,
  },
  {
    id: 'm2000',
    atMitglieder: 2_000,
    label: 'Cluster-Ära: Hallen werden kritisch',
    reward: 'cluster_era',
    buffLabel: '+3 % Grow · +1 % Siphon',
    growBonus: 0.03,
    siphonBonus: 0.01,
  },
  {
    id: 'm3500',
    atMitglieder: 3_500,
    label: 'Bundesweite Präsenz',
    reward: 'federal',
    buffLabel: 'Verdacht-Idle ×1.15 · +2 % Siphon',
    verdachtMult: 1.15,
    siphonBonus: 0.02,
  },
  {
    id: 'm4000',
    atMitglieder: 4_000,
    label: 'EU-Lobby-Wochenende',
    reward: 'eu_lobby',
    buffLabel: '+3 % Beiträge · +2 % Siphon',
    incomeBonus: 0.03,
    siphonBonus: 0.02,
  },
  {
    id: 'm5000',
    atMitglieder: 5_000,
    label: 'Imperiums-Skalierung',
    reward: 'empire',
    buffLabel: '+4 % Beiträge · +3 % Grow',
    incomeBonus: 0.04,
    growBonus: 0.03,
  },
  {
    id: 'm8000',
    atMitglieder: 8_000,
    label: 'Schattenimperium',
    reward: 'shadow',
    buffLabel: '+5 % Beiträge · Verdacht-Idle ×1.1',
    incomeBonus: 0.05,
    verdachtMult: 1.1,
  },
]

/** Meilenstein-Aktionen in der Zentrale (bleiben nach Claim freigeschaltet). */
export const MILESTONE_ACTIONS = {
  vereinsabend: {
    id: 'vereinsabend',
    milestoneId: 'm60',
    label: 'Vereinsabend',
    blurb: 'Buffet aus der Kasse: Vertrauen, ein paar Mitglieder, +1 SP.',
    cta: 'Abend starten',
    cooldownMs: 5 * 60_000,
    costKasse: 2_800,
  },
  mitgliederversammlung: {
    id: 'mitgliederversammlung',
    milestoneId: 'm200',
    label: 'Mitgliederversammlung',
    blurb: 'Zufalls-Ausgang: Applaus, Skandal oder stille Abschöpfung.',
    cta: 'MV einberufen',
    cooldownMs: 8 * 60_000,
    costKasse: 9_500,
  },
  behoerdentermin: {
    id: 'behoerdentermin',
    milestoneId: 'm750',
    label: 'Behördengang',
    blurb: 'Privat zahlt den Anwalts-Espresso – Verdacht sinkt spürbar.',
    cta: 'Termin wahrnehmen',
    cooldownMs: 12 * 60_000,
    costPrivat: 22_000,
    verdachtCut: 7,
  },
  netzwerktreffen: {
    id: 'netzwerktreffen',
    milestoneId: 'm1500',
    label: 'Netzwerktreffen',
    blurb: 'Ab 2 CSCs: Filialen werben sich gegenseitig Mitglieder zu.',
    cta: 'Netzwerk aktivieren',
    cooldownMs: 15 * 60_000,
    costKasse: 28_000,
    minCscs: 2,
  },
} as const

/** KI-Gründungskosten (Vereinskasse) – fest ~1 Mio. */
export function branchFoundKiCost(_cscCount?: number): number {
  return RATES.branchFoundCostKi
}

/** End-Tier Akquise: Empire-Wellen (Multi-Club / große Hits). */
export function hasAkquiseEmpireWave(shadyOwned: string[]): boolean {
  return shadyOwned.includes('aq_imperium_welle')
}

/** Peak-Mitglieder für dauerhafte Freischaltungen (Tabs, Skill-Tiers, Meilensteine). */
export function progressMitglieder(s: {
  mitglieder: number
  peakMitglieder?: number
}): number {
  return Math.max(s.mitglieder, s.peakMitglieder ?? 0)
}

export type StrainId = 'hecke' | 'goettinger' | 'terptrain' | 'omega'

export interface StrainDef {
  id: StrainId
  name: string
  description: string
  unlockCost: number
  yieldPerCycle: number
  cycleMs: number
  rarity: 'common' | 'rare' | 'legendary'
}

export const STRAINS: StrainDef[] = [
  {
    id: 'hecke',
    name: 'Standard Hecke',
    description: 'Zuverlässig, aber schwach – reicht nur für den Startkeller.',
    unlockCost: 0,
    yieldPerCycle: 48,
    cycleMs: 48_000,
    rarity: 'common',
  },
  {
    id: 'goettinger',
    name: 'Göttinger Gold',
    description: 'Lokale Legende. Deutlich mehr Ertrag, leichter Vertrauensbonus.',
    unlockCost: 3_800,
    yieldPerCycle: 95,
    cycleMs: 46_000,
    rarity: 'common',
  },
  {
    id: 'terptrain',
    name: 'TerpTrain Haze',
    description: 'Braucht Platz: in Hallen richtig stark, im Keller verschwendet.',
    unlockCost: 22_000,
    yieldPerCycle: 240,
    cycleMs: 50_000,
    rarity: 'rare',
  },
  {
    id: 'omega',
    name: 'Omega Kush',
    description: 'Endgame-Genetik. Lohnt sich erst mit großen Hallen + Personal.',
    unlockCost: 95_000,
    yieldPerCycle: 400,
    cycleMs: 62_000,
    rarity: 'legendary',
  },
]

export interface GrowRoomDef {
  id: string
  name: string
  unlockMitglieder: number
  unlockCost: number
  tents: number
  baseRentMonat: number
  /** Ertrag pro Zelt (Keller niedrig → Hallen lohnen sich) */
  tentYield: number
}

export const GROW_ROOMS: GrowRoomDef[] = [
  {
    id: 'keller',
    name: 'Kellerzelt Göttingen',
    unlockMitglieder: 25,
    unlockCost: 700,
    tents: 1,
    baseRentMonat: 220,
    tentYield: 0.65,
  },
  {
    id: 'halle1',
    name: 'Halle Nord',
    unlockMitglieder: 450,
    unlockCost: 9_500,
    tents: 3,
    baseRentMonat: 1_050,
    tentYield: 0.72,
  },
  {
    id: 'halle2',
    name: 'Halle Süd',
    unlockMitglieder: 1_400,
    unlockCost: 28_000,
    tents: 5,
    baseRentMonat: 2_200,
    tentYield: 0.88,
  },
  {
    id: 'campus',
    name: 'Campus-Warehouse',
    unlockMitglieder: 3_200,
    unlockCost: 85_000,
    tents: 9,
    baseRentMonat: 5_400,
    tentYield: 0.95,
  },
  {
    id: 'bunker',
    name: 'Industrie-Bunker',
    unlockMitglieder: 5_500,
    unlockCost: 190_000,
    tents: 10,
    baseRentMonat: 11_000,
    tentYield: 0.92,
  },
  {
    id: 'logistik',
    name: 'Logistik-Hub Rhein-Main',
    unlockMitglieder: 7_500,
    unlockCost: 420_000,
    tents: 14,
    baseRentMonat: 18_500,
    tentYield: 0.98,
  },
  {
    id: 'empire_farm',
    name: 'Imperiums-Gewächshaus',
    unlockMitglieder: 10_000,
    unlockCost: 950_000,
    tents: 18,
    baseRentMonat: 32_000,
    tentYield: 1.05,
  },
]

/** Nach Abmieten: so lange gesperrt, bis man neu anmieten darf (Realzeit). */
export const ROOM_RELINQUISH_COOLDOWN_MS = 4 * 60 * 1000

export function roomLeaseCooldownKey(roomId: string): string {
  return `lease_${roomId}`
}

/** Club-Anzahl für Lager-/Roh-Grenzen (mind. 1). */
export function stockScaleCscCount(cscCount: number): number {
  return Math.max(1, Math.floor(cscCount))
}

/** Lager-Komfortgrenze (g) – skaliert mit CSCs. */
export function lagerComfortLimitG(cscCount: number): number {
  return Math.floor(RATES.lagerSoftcapG * stockScaleCscCount(cscCount))
}

/** Roh ohne Cure-Crew: Ernte hält inne. */
export function rawPauseWithoutCrewG(cscCount: number): number {
  return Math.floor(RATES.rawStockAutoHarvestSoftcapG * stockScaleCscCount(cscCount))
}

/** Roh auch mit Cure-Crew: Ernte wartet auf Veredelung. */
export function rawPauseAlwaysG(cscCount: number): number {
  return Math.floor(RATES.rawStockAutoHarvestHardcapG * stockScaleCscCount(cscCount))
}

/** Ab hier beschleunigt Auto-Cure (mehrere Batches). */
export function cureCatchupFromG(cscCount: number): number {
  return Math.floor(RATES.cureBacklogSoftcapG * stockScaleCscCount(cscCount))
}

/** Ab hier beschleunigt Auto-Ausgabe. */
export function dispenseCatchupFromG(cscCount: number): number {
  return Math.floor(RATES.dispenseBacklogFromG * stockScaleCscCount(cscCount))
}

/** Abgepackt ohne starken Ausgabe-Druck: Abpacken hält inne. */
export function trimmedPauseWithoutCrewG(cscCount: number): number {
  return Math.floor(RATES.trimmedPauseSoftcapG * stockScaleCscCount(cscCount))
}

/** Abgepackt auch mit Ausgabe-Crew: Abpacken wartet auf den Schalter. */
export function trimmedPauseAlwaysG(cscCount: number): number {
  return Math.floor(RATES.trimmedPauseHardcapG * stockScaleCscCount(cscCount))
}

/** Ausgabe-Batch skaliert leicht mit Club-Anzahl. */
export function distEmpireMult(cscCount: number): number {
  return 1 + RATES.distPerExtraCsc * Math.max(0, stockScaleCscCount(cscCount) - 1)
}

/** Keller-Ertrag bricht ein, sobald das Imperium größer wird – Hallen werden Pflicht. */
export const KELLER_SOFTCAP_MEMBERS = 200
/** Ab wie vielen Imperiums-Mitgliedern Hallen einen Skalierungsbonus bekommen. */
export const HALL_EMPIRE_SCALE_AT = 400

/** Cluster-Zellen → Ertragsfaktor (weich, nicht ×Zellen). */
export function clusterYieldFactor(cells: number): number {
  const c = Math.max(1, Math.floor(cells))
  return 1 + (c - 1) * RATES.clusterYieldPerExtraCell
}

export type StaffId = 'grower' | 'ernter' | 'ausgabe' | 'inkasso' | 'anwalt' | 'verteidiger'

export interface StaffDef {
  id: StaffId
  name: string
  description: string
  baseCost: number
  costScale: number
  max: number
  wageMonat: number
}

export const STAFF: StaffDef[] = [
  {
    id: 'grower',
    name: 'Werkstudent / Grower',
    description: '+Grow-Tempo und Auto-Ernte (Pflanzen → Roh), zusammen mit Anbau-NPCs.',
    baseCost: 800,
    costScale: 1.35,
    max: 12,
    wageMonat: 450,
  },
  {
    id: 'ernter',
    name: 'Abpacker',
    description: 'Stärkt Auto-Abpacken (Roh → abgepackt).',
    baseCost: 1_000,
    costScale: 1.32,
    max: 10,
    wageMonat: 520,
  },
  {
    id: 'ausgabe',
    name: 'Ausgabehelfer',
    description: 'Stärkt Auto-Ausgabe-Menge – Behörden-Verzögerung bleibt.',
    baseCost: 900,
    costScale: 1.3,
    max: 10,
    wageMonat: 400,
  },
  {
    id: 'inkasso',
    name: 'Inkasso-Büro',
    description: 'Presst Gebühren aus Austrittswilligen. +Privatvermögen.',
    baseCost: 5_000,
    costScale: 1.5,
    max: 5,
    wageMonat: 950,
  },
  {
    id: 'anwalt',
    name: 'Vereins-Anwalt',
    description: 'Senkt StA-Verdacht monatlich. Kündigt bei hohem Shady-Level.',
    baseCost: 12_000,
    costScale: 1.0,
    max: 1,
    wageMonat: 1_900,
  },
  {
    id: 'verteidiger',
    name: 'Strafverteidiger',
    description: 'Teuer, aber hält die Staatsanwaltschaft auf Distanz.',
    baseCost: 40_000,
    costScale: 1.0,
    max: 1,
    wageMonat: 6_200,
  },
]

export const LAWYER_QUIT_SHADY_LEVEL = 6

export type ShadyPath = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h'

/** Skill-Kauf: Vereinskasse (1×) oder Privatvermögen (Tunnel-Aufpreis). */
export type SkillPaySource = 'kasse' | 'privat'

/**
 * Privat → Skill muss „zurück in den Verein getunnelt“ werden
 * (Scheinrechnungen, Darlehen an Services-GmbH, …). Deshalb teurer.
 */
export const SKILL_PRIVAT_PAY_MULT = 10

/**
 * Ab Tier 3: Listenpreis × GROWTH^(tier−2).
 * T3 ×4, T4 ×16, T5 ×64, T6 ×256 — sonst kauft ein 10-CSC-Imperium alles sofort.
 */
export const SKILL_TIER_COST_GROWTH = 4

export function skillTierCostMult(tier: number): number {
  if (tier < 3) return 1
  return Math.pow(SKILL_TIER_COST_GROWTH, Math.floor(tier) - 2)
}

/** Listenpreis inkl. Tier-Aufschlag (vor Privat-Tunnel). */
export function skillListedCost(baseCost: number, tier: number): number {
  const mult = skillTierCostMult(tier)
  if (mult <= 1) return baseCost
  return Math.floor(baseCost * mult)
}

export function skillPayCost(
  baseCost: number,
  source: SkillPaySource,
  tier = 0,
): number {
  const listed = skillListedCost(baseCost, tier)
  if (source === 'privat') return Math.ceil(listed * SKILL_PRIVAT_PAY_MULT)
  return listed
}

/** Wohin der Skill vor allem zahlt – UI-Hinweis, keine harte Gate. */
export type SkillPayout = 'verein' | 'privat' | 'hybrid'

export interface ShadyUpgradeDef {
  id: string
  path: ShadyPath
  name: string
  description: string
  cost: number
  requires?: string[]
  shadyPoints: number
  /** Zeile im Skilltree (0 = Wurzel) */
  tier: number
  /** Spalte bei Verzweigungen (0..n) */
  branch?: number
  /** Zusätzliches Mitglieder-Gate (neben Tier-Gate) */
  unlockAtMitglieder?: number
  /** Explizit: Vereinskasse / Privat / beides (sonst aus Pfad abgeleitet) */
  payout?: SkillPayout
}

/** Volltarif-Mitglieder-Softcap – wächst mit CSC-Netz. */
export function feeSoftcapMembersFor(cscCount: number): number {
  const n = Math.max(1, Math.floor(cscCount))
  return Math.min(
    RATES.feeSoftcapMax,
    RATES.feeSoftcapMembers + (n - 1) * RATES.feeSoftcapPerExtraCsc,
  )
}

/**
 * Privat-Abschöpfung aus Holding/Plattformen: 1 Mega-CSC schwach,
 * Imperium mit mehreren CSCs schaltet die volle Marge frei.
 */
export function cscPrivatEfficiency(cscCount: number): number {
  const n = Math.max(1, Math.floor(cscCount))
  if (n <= 1) return 0.2
  if (n === 2) return 0.38
  if (n === 3) return 0.55
  if (n === 4) return 0.72
  if (n === 5) return 0.88
  return 1
}

export function skillPayoutOf(def: ShadyUpgradeDef): SkillPayout {
  if (def.payout) return def.payout
  if (def.path === 'a' || def.path === 'd') return 'privat'
  if (def.path === 'f' || def.path === 'g') return 'verein'
  return 'hybrid'
}

export const SKILL_PAYOUT_LABELS: Record<SkillPayout, string> = {
  verein: '→ Vereinskasse',
  privat: '→ Privat',
  hybrid: '→ Verein & Privat',
}

/**
 * Monatliche Prüfungs-Rücklage (Zielgröße vor Gain-Cap).
 * 0 unter StartAt. Wirklich abgezogen wird in settleMonth nur
 * min(dies, Monatsgewinn × privatAuditMaxShareOfGain) — nie unter Monats-Start.
 */
export function privatAuditSink(privat: number): number {
  if (privat < RATES.privatAuditStartAt) return 0
  const millions = Math.max(0, privat / 1_000_000)
  const rate = Math.min(
    RATES.privatAuditCapRate,
    RATES.privatAuditBaseRate + millions * RATES.privatAuditPerMillion,
  )
  return privat * rate
}

export const SHADY_UPGRADES: ShadyUpgradeDef[] = [
  // ─── Pfad A · GmbH-Konstrukt (Services / Beteiligungs-UG / „Community-Holding irgendwann™“) ───
  {
    id: 'berater',
    path: 'a',
    name: 'Services-GmbH-Beratung',
    description:
      'Auto-Abfluss Vereinskasse → Privat (Basis). Holding-/Plattform-Margen brauchen mehrere CSCs – ein Mega-Club allein lässt die GmbH hungern.',
    cost: 15_000,
    shadyPoints: 1,
    tier: 0,
    branch: 0,
    payout: 'privat',
  },
  {
    id: 'spesen_heft',
    path: 'a',
    name: 'Spesen-Belegheft',
    description:
      '+1,5 % Siphon. Jede Fahrt zur Halle ist „Vorstandsdienst“ – Belegheft nie leer.',
    cost: 9_500,
    shadyPoints: 1,
    tier: 0,
    branch: 1,
  },
  {
    id: 'steuerpool',
    path: 'a',
    name: 'Finanzaufsicht-Folie',
    description:
      '−5 % Ausgaben im Notbetrieb. PowerPoint: „Zustimmungsvorbehalt in Arbeit.“ Applaus im Discord.',
    cost: 28_000,
    requires: ['berater'],
    shadyPoints: 1,
    tier: 1,
    branch: 0,
  },
  {
    id: 'pruef_vermeid',
    path: 'a',
    name: 'Prüfungsvermeidungs-GmbH',
    description:
      'Schein-Audit −40 % Kosten. Die GmbH prüft den Verein – und stellt dem Verein die Rechnung.',
    cost: 95_000,
    requires: ['steuerpool', 'spesen_heft'],
    shadyPoints: 2,
    tier: 2,
    branch: 2,
  },
  {
    id: 'immobilien',
    path: 'a',
    name: 'Hallen-an-sich-selbst-Vermieten',
    description:
      'Services vermietet dem Verein die Halle zum „marktüblichen“ Premium. §181? Befreit, natürlich.',
    cost: 45_000,
    requires: ['berater'],
    shadyPoints: 2,
    tier: 1,
    branch: 1,
  },
  {
    id: 'software',
    path: 'a',
    name: 'Mitgliedersoftware-Lizenz',
    description:
      'Monatliche IT-Gebühr pro Filial-CSC. Ohne unsere Server „läuft nichts mehr“ – steht so im Zehnseiter.',
    cost: 60_000,
    requires: ['berater'],
    shadyPoints: 2,
    tier: 1,
    branch: 2,
  },
  {
    id: 'fuhrpark',
    path: 'a',
    name: 'Staufenberg-Shuttle-Leasing',
    description:
      '+2 % Siphon. Jeder Grow-Raum „braucht“ Leasing – Anlage inklusive Imagefilm.',
    cost: 85_000,
    requires: ['immobilien'],
    shadyPoints: 2,
    tier: 2,
    branch: 1,
  },
  {
    id: 'darlehen',
    path: 'a',
    name: '21-Seiten-Darlehen',
    description:
      'Verein ↔ GmbH leihen sich Geld. Ohne Vereinsliquidität: GmbH „sofort insolvenzgefährdet“. +3 % Siphon.',
    cost: 120_000,
    requires: ['immobilien', 'software'],
    shadyPoints: 3,
    tier: 2,
    branch: 0,
  },
  {
    id: 'holdingdach',
    path: 'a',
    name: 'Beteiligungs-UG-Dach',
    description:
      'Bündelt GmbHs unter der UG. +4 % Siphon. Community-Holding? „Langfristig.“™',
    cost: 350_000,
    requires: ['darlehen', 'fuhrpark'],
    shadyPoints: 3,
    tier: 3,
    branch: 0,
  },
  {
    id: 'csc_franchise',
    path: 'a',
    name: '180×500-Vision',
    description:
      '+3 % Siphon und +1 Wachstum pro CSC. Schaltet das Netz frei: Holding-Margen skalieren mit der Club-Zahl.',
    cost: 500_000,
    requires: ['holdingdach'],
    shadyPoints: 4,
    tier: 4,
    branch: 0,
    payout: 'privat',
  },
  {
    id: 'konzernbilanz',
    path: 'a',
    name: '„Wo ist das Geld hin?“-Optimierer',
    description:
      '+5 % Siphon über alle Vereine. Finanzbericht mit zwei Jahren Verzögerung – dafür jetzt schon Abfluss.',
    cost: 2_500_000,
    requires: ['csc_franchise'],
    shadyPoints: 4,
    tier: 5,
    branch: 0,
  },

  // ─── Pfad B · Mitglieder & Büro ───
  {
    id: 'manual_scout',
    path: 'b',
    name: 'Northdata-Radar (manuell)',
    description:
      'Team-Tab: langer CD (~10 Min), findet NPCs und Vorstandskandidaten. Neuer CSC braucht den Kandidat-Trait (nicht nur „geeignet“).',
    cost: 14_000,
    shadyPoints: 1,
    tier: 0,
    branch: 0,
  },
  {
    id: 'autoverlaengerung',
    path: 'b',
    name: 'Kündigungs-Labyrinth',
    description:
      '+8 % effektive Beiträge durch „vergessene“ Kündigungen. Tokens verfallen beim Austritt – fair.',
    cost: 12_000,
    shadyPoints: 1,
    tier: 0,
    branch: 1,
  },
  {
    id: 'click_desk',
    path: 'b',
    name: 'Akquise-Arbeitsplatz',
    description:
      'Mitglieder-Akquise-CD −25 %. Klemmbrett, Status „Noch Plätze frei (Umstrukturierung).“',
    cost: 18_000,
    shadyPoints: 1,
    tier: 0,
    branch: 2,
  },
  {
    id: 'mv_light',
    path: 'b',
    name: 'Mitgliederversammlung light',
    description:
      '+0,6 Vertrauen/Monat. 12 Minuten Zoom, keine Zahlen, alle fühlen sich gehört.',
    cost: 10_000,
    shadyPoints: 1,
    tier: 0,
    branch: 3,
  },
  {
    id: 'sepa_zwang',
    path: 'b',
    name: 'SEPA-Lastschrift-Zwang',
    description:
      '+5 % Beiträge (Volltarif-Deckel bleibt). Wer kein Mandat erteilt, „ist noch in Klärung“ – Verdacht-Idle +0,04.',
    cost: 13_500,
    shadyPoints: 1,
    tier: 0,
    branch: 4,
  },
  {
    id: 'auto_scout',
    path: 'b',
    name: 'Passiv-Scouting',
    description:
      'Auto-Scout (~alle 5 Min). Ab 1000 Mitgl. – nachdem du per manuellem Scout expandiert hast.',
    cost: 45_000,
    requires: ['manual_scout'],
    shadyPoints: 2,
    tier: 1,
    branch: 0,
    unlockAtMitglieder: 1000,
  },
  {
    id: 'mahnwesen',
    path: 'b',
    name: 'Lastschrift-Nachbrenner',
    description:
      'Inkasso schärfer → mehr Privatgeld. Früher: Anmeldung ohne Zahlung. Jetzt: Rechnung zuerst.',
    cost: 28_000,
    requires: ['autoverlaengerung'],
    shadyPoints: 2,
    tier: 1,
    branch: 1,
  },
  {
    id: 'rhetorik',
    path: 'b',
    name: 'Stammtisch-Rhetorik',
    description:
      'Vertrauensverlust halbiert. „Tokens sind kein Geld“ – 130 Leute im Voice, Mikro aus, Applaus an.',
    cost: 35_000,
    requires: ['autoverlaengerung'],
    shadyPoints: 2,
    tier: 1,
    branch: 2,
  },
  {
    id: 'scout_tempo',
    path: 'b',
    name: 'HR-Taktgeber',
    description:
      'Passiv-Scout-Intervall −35 %. Fluktuation 1000 rein / 1000 raus – Radar bleibt warm.',
    cost: 70_000,
    requires: ['auto_scout'],
    shadyPoints: 2,
    tier: 2,
    branch: 0,
  },
  {
    id: 'auto_satzung',
    path: 'b',
    name: 'Satzung-noch-nicht-im-Register',
    description:
      'Auto +1 SP/Monat zusätzlich zur Basis-Organigramm-Pflege. Solange nichts eingetragen ist, sind wir alle im Amt. Oder keiner.',
    cost: 65_000,
    requires: ['click_desk'],
    shadyPoints: 2,
    tier: 2,
    branch: 1,
    payout: 'verein',
  },
  {
    id: 'auto_stammtisch',
    path: 'b',
    name: 'Sonntags-Discord-Bot',
    description:
      'Auto +Vertrauen/Monat. Jeden zweiten Sonntag 19 Uhr – ohne dass du einloggst.',
    cost: 55_000,
    requires: ['rhetorik'],
    shadyPoints: 2,
    tier: 2,
    branch: 2,
  },
  {
    id: 'scout_radar',
    path: 'b',
    name: 'Gründungsmitglieder-Bonus',
    description:
      'Mehr Treffer & Vorstandskandidaten beim Scout. Stimmengewicht: „zwei Fünfunddreißigstel“, logisch.',
    cost: 120_000,
    requires: ['scout_tempo'],
    shadyPoints: 3,
    tier: 3,
    branch: 0,
  },
  {
    id: 'tokenupsell',
    path: 'b',
    name: '„Tokens sind kein Geld“ ×2',
    description:
      'Akquise-Token verdoppelt. Interne Recheneinheit, kein Gutschein, nicht auszahlbar – fühlt sich trotzdem teuer an.',
    cost: 90_000,
    requires: ['mahnwesen', 'rhetorik'],
    shadyPoints: 3,
    tier: 3,
    branch: 1,
  },
  {
    id: 'warteliste',
    path: 'b',
    name: 'Aufnahmestopp-Premium',
    description:
      '+5 % Beiträge (Volltarif-Deckel bleibt). „Maximale Mitgliederzahl erreicht“ – Warteliste trotzdem kassiert.',
    cost: 150_000,
    requires: ['tokenupsell'],
    shadyPoints: 2,
    tier: 4,
    branch: 1,
  },
  {
    id: 'communityapp',
    path: 'b',
    name: 'Mitglieder-App Premium',
    description:
      '+4 % Beiträge. In-App-Käufe, Push „Bitte warten“, analoge Enttäuschung vor Ort.',
    cost: 280_000,
    requires: ['warteliste'],
    shadyPoints: 3,
    tier: 5,
    branch: 1,
  },
  {
    id: 'knospendoc',
    path: 'b',
    name: 'KnospenDoc Telemedizin',
    description:
      'Medizinal-Plattform: Gebühr/Mitglied → Privat, aber volle Marge erst mit CSC-Netz (1 Club ≈ 20 %). Name: bewusst dämlich.',
    cost: 360_000,
    requires: ['communityapp'],
    shadyPoints: 3,
    tier: 6,
    branch: 1,
    payout: 'privat',
  },
  {
    id: 'europa_standard',
    path: 'b',
    name: 'Europa-Standard™',
    description:
      'Siegel gegen Gebühr (~0,55 €/Mitgl./Mon. → Privat) +3 % Beiträge. Qualität aus der Folie, nicht aus dem Labor.',
    cost: 410_000,
    requires: ['knospendoc'],
    shadyPoints: 3,
    tier: 6,
    branch: 0,
  },
  {
    id: 'cannabis_adac',
    path: 'b',
    name: 'ADAC für Cannabis',
    description:
      'Offiziell „GrünPannenhilfe“: ~0,95 €/Mitgl./Mon. → Privat, +0,4 Vertrauen. Abschleppen? Eher Abkassieren.',
    cost: 440_000,
    requires: ['knospendoc'],
    shadyPoints: 3,
    tier: 6,
    branch: 2,
  },
  {
    id: 'loyalitytrap',
    path: 'b',
    name: 'Token-Verfall-Falle',
    description:
      'Weniger Vertrauensverlust, schärferes Inkasso. Austritt = Tokens weg. Community first.',
    cost: 520_000,
    requires: ['knospendoc', 'mahnwesen'],
    shadyPoints: 3,
    tier: 6,
    branch: 3,
  },

  // ─── Pfad C · Verschleierung ───
  {
    id: 'kontovollmacht',
    path: 'c',
    name: 'Alleinige Kontovollmacht',
    description:
      '−Verdacht-Idle. Neuer Vorstand hat „noch keinen Zugriff auf Konten und Postfächer.“ Perfekt.',
    cost: 20_000,
    shadyPoints: 2,
    tier: 0,
    branch: 0,
  },
  {
    id: 'satzung_schild',
    path: 'c',
    name: '„Alles nach Satzung“-Schild',
    description:
      'Verdacht-Idle −15 %. Laminierter Ausdruck an der Tür. StA liest trotzdem weiter.',
    cost: 12_000,
    shadyPoints: 1,
    tier: 0,
    branch: 1,
  },
  {
    id: 'geruchsfolie',
    path: 'c',
    name: 'Geruchsfilter-Folie',
    description:
      'Mold-Vertrauenshit −35 %. Folie aus dem Baumarkt, Zertifikat aus dem Copy-Shop.',
    cost: 11_000,
    shadyPoints: 1,
    tier: 0,
    branch: 2,
  },
  {
    id: 'schimmel',
    path: 'c',
    name: 'Schimmel-Vertuschung',
    description:
      'Mold-Vertrauensverlust halbiert. Stammtisch-Folie: „Qualitätsthema, kein Thema.“',
    cost: 40_000,
    requires: ['kontovollmacht'],
    shadyPoints: 2,
    tier: 1,
    branch: 0,
  },
  {
    id: 'strohmann_skill',
    path: 'c',
    name: 'Strohmann-Netz',
    description:
      'Strohmänner an CSCs freischalten. Auf dem Briefkopf steht Community, im HRB steht Privat.',
    cost: 55_000,
    requires: ['kontovollmacht'],
    shadyPoints: 2,
    tier: 1,
    branch: 1,
  },
  {
    id: 'aktenkeller',
    path: 'c',
    name: 'Fünf-Monate-Kontoauszüge-weg',
    description:
      'Krisen-Timeouts milder. „Unterlagen werden gesichert“ – irgendwo zwischen Discord und Keller.',
    cost: 160_000,
    requires: ['schimmel'],
    shadyPoints: 2,
    tier: 2,
    branch: 0,
  },
  {
    id: 'offshore',
    path: 'c',
    name: 'Offshore-Holding',
    description:
      'Privat +0,8 %/Monat (Zinsen dämpfen bei großem Vermögen). Kein Cent an mich persönlich – nur Kredite. Versprochen.',
    cost: 200_000,
    requires: ['schimmel', 'strohmann_skill'],
    shadyPoints: 4,
    tier: 2,
    branch: 1,
  },
  {
    id: 'schwarz_netz',
    path: 'c',
    name: 'Schwarzmarkt-Netz',
    description:
      'Illegale Gras-Deals: mehr Privat, weniger StA-Hit. Tokens bleiben „kein Verkauf“.',
    cost: 95_000,
    requires: ['kontovollmacht'],
    shadyPoints: 3,
    tier: 2,
    branch: 2,
  },
  {
    id: 'pr_hotline',
    path: 'c',
    name: 'Rundmail-Freigabeschleife',
    description:
      'PR günstiger/stärker + leichtes passives Barometer. Gegen DHV-Kritik: 52 Unterschriften, null Zahlen.',
    cost: 95_000,
    requires: ['aktenkeller'],
    shadyPoints: 2,
    tier: 3,
    branch: 0,
  },
  {
    id: 'pr_schild',
    path: 'c',
    name: 'Revisoren-Schweigepflicht-Entbindung',
    description:
      '−0.4 Verdacht/Monat und starkes passives PR-Barometer. Klingt nach Transparenz, wirkt wie Schild.',
    cost: 320_000,
    requires: ['aktenkeller', 'offshore'],
    shadyPoints: 3,
    tier: 3,
    branch: 1,
  },
  {
    id: 'schattenbuch',
    path: 'c',
    name: 'Schattenbuchhaltung',
    description:
      '+3 % Siphon. Doppelte Wahrheit: Vereinsfolie vs. GmbH-Excel.',
    cost: 750_000,
    requires: ['pr_schild'],
    shadyPoints: 4,
    tier: 4,
    branch: 1,
  },
  {
    id: 'blackbox',
    path: 'c',
    name: 'Blackbox nach Zahlungsstopp',
    description:
      'Aktivierbar: +8 % Siphon, kürzere Krisen. GmbHs ohne Vereinsgeld? „Insolvenzgefährdet.“',
    cost: 420_000,
    requires: ['schattenbuch'],
    shadyPoints: 4,
    tier: 5,
    branch: 1,
  },

  // ─── Pfad D · Malta ───
  {
    id: 'malta_shell',
    path: 'd',
    name: 'Malta Shell (CHRA-Style)',
    description:
      'Briefkastenfirma. Basis für Holding-Gebühren. Sonne, IBAN, Harm-Reduction-Wording.',
    cost: 220_000,
    shadyPoints: 3,
    tier: 0,
    branch: 0,
  },
  {
    id: 'malta_fees',
    path: 'd',
    name: 'EU-Servicegebühr',
    description:
      'Pro Mitglied Holding-Gebühr → Privat. „Nicht-kommerziell“, aber die Rechnung ist real.',
    cost: 380_000,
    requires: ['malta_shell'],
    shadyPoints: 3,
    tier: 1,
    branch: 0,
  },
  {
    id: 'malta_passport',
    path: 'd',
    name: 'Membership Passport',
    description:
      '+Vertrauen/Monat. Eine CHRA gleichzeitig – außer im PowerPoint.',
    cost: 450_000,
    requires: ['malta_shell'],
    shadyPoints: 2,
    tier: 1,
    branch: 1,
  },
  {
    id: 'malta_siphon',
    path: 'd',
    name: 'Cross-Border Siphon',
    description:
      '+5 % globaler Siphon. Göttingen bucht, Valletta lächelt.',
    cost: 900_000,
    requires: ['malta_fees', 'malta_passport'],
    shadyPoints: 4,
    tier: 2,
    branch: 0,
  },
  {
    id: 'malta_loyalty',
    path: 'd',
    name: 'Loyalty Desk Valletta',
    description:
      'Starke Vertrauensregen. Warteliste mit Meerblick.',
    cost: 1_200_000,
    requires: ['malta_passport', 'malta_fees'],
    shadyPoints: 3,
    tier: 2,
    branch: 1,
  },
  {
    id: 'malta_vault',
    path: 'd',
    name: 'Valletta Vault',
    description:
      'Privat +0,5 %/Monat zusätzlich (Zinsen dämpfen bei großem Vermögen). Community-Holding-Zwischenschritt.',
    cost: 1_800_000,
    requires: ['malta_siphon'],
    shadyPoints: 4,
    tier: 3,
    branch: 0,
  },
  {
    id: 'malta_empire',
    path: 'd',
    name: 'Pan-EU Hub',
    description:
      'Skaliert hart mit CSC-Anzahl. Dach über Dächern – Stiftungsversprechen inklusive.',
    cost: 5_000_000,
    requires: ['malta_vault', 'malta_loyalty'],
    shadyPoints: 5,
    tier: 4,
    branch: 0,
  },

  // ─── Pfad E · Leadership ───
  {
    id: 'lead_playbook',
    path: 'e',
    name: 'Vorstands-Playbook',
    description:
      'Vorstände günstiger (−25 %). Alleiniges Vertretungsrecht, §181-Befreiung im Kleingedruckten.',
    cost: 35_000,
    shadyPoints: 1,
    tier: 0,
    branch: 0,
  },
  {
    id: 'schichtplan',
    path: 'e',
    name: 'Ehrenamtlicher Schichtplan',
    description:
      'Mitglieder helfen unbezahlt (+Wachstum). Excel heißt „Ehrenamt“, die Stunden sind trotzdem echt.',
    cost: 16_000,
    shadyPoints: 1,
    tier: 0,
    branch: 1,
  },
  {
    id: 'lead_roster',
    path: 'e',
    name: 'Personalakte digital',
    description:
      '+2 Roster-Slots / CSC. Gehaltsfolie leak: „angemessen trotz Liquiditätsengpass“ – Mitgliede kriegen eh nichts.',
    cost: 70_000,
    requires: ['lead_playbook'],
    shadyPoints: 1,
    tier: 1,
    branch: 0,
  },
  {
    id: 'lead_loyal_train',
    path: 'e',
    name: 'Linientreue-Schulung',
    description:
      'Loyal-Vorstände −20 % Einsetz-Kosten, +Vertrauen. Wer die GmbH-Folie hinterfragt, fliegt aus dem Voice.',
    cost: 140_000,
    requires: ['lead_playbook'],
    shadyPoints: 2,
    tier: 1,
    branch: 1,
  },
  {
    id: 'lead_ki_core',
    path: 'e',
    name: 'KI-Agent Core',
    description:
      'KI-Manager für CSCs. Ersetzt den Anwalt, der das Mandat mitten im Stammtisch niederlegt.',
    cost: 400_000,
    requires: ['lead_playbook'],
    shadyPoints: 3,
    tier: 1,
    branch: 2,
  },
  {
    id: 'lead_loyal_network',
    path: 'e',
    name: 'Linientreue-Netzwerk',
    description:
      'Loyal: +2 % Siphon, +Wachstum. Offener Brief ready, Zahlen fehlen.',
    cost: 320_000,
    requires: ['lead_loyal_train'],
    shadyPoints: 3,
    tier: 2,
    branch: 1,
  },
  {
    id: 'lead_ki_ops',
    path: 'e',
    name: 'KI-Ops Autopilot',
    description:
      'KI: +Siphon, mehr Mitgl., etwas Verdacht. Mute-Button inklusive.',
    cost: 650_000,
    requires: ['lead_ki_core'],
    shadyPoints: 3,
    tier: 2,
    branch: 2,
  },
  {
    id: 'lead_ki_swarm',
    path: 'e',
    name: 'KI-Schwarm',
    description:
      'KI-Kosten −25 %, mehr Mitglieder-Tick. 130 Bots klatschen synchron.',
    cost: 2_200_000,
    requires: ['lead_ki_ops'],
    shadyPoints: 4,
    tier: 3,
    branch: 2,
  },
  {
    id: 'lead_hybrid',
    path: 'e',
    name: 'Hybrid-Governance',
    description:
      '+2 % Siphon wenn Loyal- und KI-CSCs existieren. Aussage gegen Aussage, Register offen.',
    cost: 3_500_000,
    requires: ['lead_loyal_network', 'lead_ki_ops'],
    shadyPoints: 5,
    tier: 4,
    branch: 1,
  },

  // ─── Pfad F · Produktion ───
  {
    id: 'grow_led',
    path: 'f',
    name: 'LED „Selbstkosten 4–8 €“',
    description:
      '+12 % Grow-Tempo. Orientierungspreis, kein Verkauf, trotzdem knallt die Stromrechnung.',
    cost: 8_500,
    shadyPoints: 1,
    tier: 0,
    branch: 0,
  },
  {
    id: 'grow_nutes',
    path: 'f',
    name: 'Nährstoff-Protokoll',
    description:
      '+18 % Ertrag/Zyklus. Services-GmbH liefert „Technik“ – Verein zahlt Beratung.',
    cost: 16_000,
    requires: ['grow_led'],
    shadyPoints: 1,
    tier: 1,
    branch: 0,
  },
  {
    id: 'cure_rack',
    path: 'f',
    name: 'Abpack-Tische',
    description:
      '+55 % Abpacken-Menge (Auto + manuell). Foliert schneller als die Transparenz.',
    cost: 14_000,
    shadyPoints: 1,
    tier: 0,
    branch: 1,
  },
  {
    id: 'ausgabe_desk',
    path: 'f',
    name: 'Abgabeschalter „kein Verkauf“',
    description:
      '+55 % Ausgabemenge (Auto + manuell). Bargeld? Verboten. Token-Rechnung? Sehr erlaubt.',
    cost: 14_000,
    shadyPoints: 1,
    tier: 0,
    branch: 2,
  },
  {
    id: 'schere_waage',
    path: 'f',
    name: 'Schere & Waage',
    description:
      '+28 % Abpacken und +15 % Ausgabe (Auto + manuell). Frühspiel-Pipeline: tippen lohnt sich.',
    cost: 7_500,
    shadyPoints: 1,
    tier: 0,
    branch: 3,
  },
  {
    id: 'entfeuchter',
    path: 'f',
    name: 'Keller-Entfeuchter',
    description:
      'Schimmelrisiko −25 %. Brummt laut, Folie sagt „EU-Luftgüte“.',
    cost: 9_000,
    shadyPoints: 1,
    tier: 0,
    branch: 4,
  },
  {
    id: 'hall_rebate',
    path: 'f',
    name: 'Hallen-Förderung',
    description:
      'Grow-Raum-Unlock −25 %. Verein sammelt leichter – GmbH schreibt Rechnung später.',
    cost: 28_000,
    requires: ['grow_led'],
    shadyPoints: 2,
    tier: 2,
    branch: 0,
  },
  {
    id: 'ausgabe_247',
    path: 'f',
    name: '24/7 Ausgabe-Schicht',
    description:
      '+35 % Ausgabemenge (Auto + manuell). Jemand „Ehrenamt“ um 3 Uhr – Lohn trotzdem.',
    cost: 75_000,
    requires: ['ausgabe_desk', 'schere_waage'],
    shadyPoints: 2,
    tier: 2,
    branch: 3,
  },
  {
    id: 'quality_lab',
    path: 'f',
    name: 'Qualitätslabor',
    description:
      'Qualität steigt; Token-€/g +0,8; +18 % Abpacken-Menge. Shady-Punkte boosten zusätzlich alle €/g in die Vereinskasse (+1 %/Punkt).',
    cost: 45_000,
    requires: ['grow_nutes', 'cure_rack'],
    shadyPoints: 2,
    tier: 2,
    branch: 1,
    payout: 'verein',
  },
  {
    id: 'kasse_lock',
    path: 'f',
    name: 'Kassen-Sperrkonto',
    description:
      'Siphon-Reserve +8 000 €. Damit die Halle kommt, bevor der Zahlungsstopp kommt.',
    cost: 55_000,
    requires: ['ausgabe_desk'],
    shadyPoints: 2,
    tier: 2,
    branch: 2,
  },
  {
    id: 'grow_co2',
    path: 'f',
    name: 'CO₂-Anreicherung',
    description:
      '+10 % Ertrag je Halle (ab Nord). Staufenberg-Vibes, Solingen optional.',
    cost: 90_000,
    requires: ['grow_nutes', 'hall_rebate'],
    shadyPoints: 3,
    tier: 3,
    branch: 0,
  },
  {
    id: 'retail_flow',
    path: 'f',
    name: 'Mitglieder-Ausgabe-Flow',
    description:
      '+40 % Ausgabe, −Verderb. Kasse füllt sich – Tokens bleiben „kein Geld“.',
    cost: 120_000,
    requires: ['ausgabe_desk', 'quality_lab'],
    shadyPoints: 3,
    tier: 3,
    branch: 1,
  },
  {
    id: 'prod_holding',
    path: 'f',
    name: 'Betreibergesellschaft Grow',
    description:
      'Mieten −20 %, +8 % Grow. Services betreibt, Verein „ermöglicht“. Bunker wird rentabel.',
    cost: 380_000,
    requires: ['grow_co2', 'retail_flow', 'kasse_lock'],
    shadyPoints: 4,
    tier: 4,
    branch: 0,
  },

  // ─── Pfad G · Cluster / Zellenbau ───
  {
    id: 'cluster_1',
    path: 'g',
    name: 'Erste Zelle',
    description:
      '+20 % Hallen-Ertrag. Eine Zelle, ein Zweigverein, ein Delegierter – Keller bleibt Keller.',
    cost: 35_000,
    shadyPoints: 1,
    tier: 0,
    branch: 0,
  },
  {
    id: 'nachbar_petzen',
    path: 'g',
    name: 'Nachbarschafts-Petze',
    description:
      '„Die riecht man nicht“ – Hallenmiete −12 %, Verdacht-Idle +0,05. Stammtisch nickt.',
    cost: 28_000,
    shadyPoints: 1,
    tier: 0,
    branch: 1,
  },
  {
    id: 'parkplatz',
    path: 'g',
    name: 'Parkplatz-Deal',
    description:
      'Hallen-Unlock −10 %, Hallenmiete −5 %. Der Platz gehört dem Cousin – Rechnung dem Verein.',
    cost: 22_000,
    shadyPoints: 1,
    tier: 0,
    branch: 2,
  },
  {
    id: 'brandschutz_luecke',
    path: 'g',
    name: 'Brandschutz-Lücke',
    description:
      'Tür zugestellt: +15 % Hallen-Ertrag, Schimmel +25 %. Bestandsschutz behauptet.',
    cost: 55_000,
    requires: ['cluster_1'],
    shadyPoints: 2,
    tier: 1,
    branch: 0,
  },
  {
    id: 'gemeinschaftskueche',
    path: 'g',
    name: 'Gemeinschaftsküche',
    description:
      'Mikrowelle + Mini-Stammtisch zwischen Zellen: +Vertrauen/Monat. Lohn gibt’s eh nicht.',
    cost: 48_000,
    requires: ['cluster_1'],
    shadyPoints: 2,
    tier: 1,
    branch: 1,
  },
  {
    id: 'cluster_3',
    path: 'g',
    name: 'Drei-Zellen-Plan',
    description:
      'Bis 3 CSCs / Halle (×3 Ertrag, Miete ×1,55). Klassiker aus der 180-Clubs-Folie.',
    cost: 180_000,
    requires: ['cluster_1', 'brandschutz_luecke'],
    shadyPoints: 3,
    tier: 2,
    branch: 0,
    unlockAtMitglieder: 2000,
  },
  {
    id: 'lueftung_shared',
    path: 'g',
    name: 'Gemeinsame Abluft',
    description:
      'Ein Rohr für alle: −40 % Schimmel-Chance bei gesparter Lüftung. Nachbar merkt’s trotzdem.',
    cost: 95_000,
    requires: ['nachbar_petzen', 'cluster_1'],
    shadyPoints: 2,
    tier: 2,
    branch: 1,
  },
  {
    id: 'baurecht_grau',
    path: 'g',
    name: 'Baurechtliche Grauzone',
    description:
      '„Bestandsschutz“: Grow-Unlock −30 %. Genehmigung folgt nach der Ernte.',
    cost: 140_000,
    requires: ['gemeinschaftskueche'],
    shadyPoints: 2,
    tier: 2,
    branch: 2,
  },
  {
    id: 'zellenplan_chaos',
    path: 'g',
    name: 'Zellenplan-Chaos',
    description:
      'Falsche Etiketten: +2 % Siphon „Schwund“. Wie fehlende Kontoauszüge, nur grüner.',
    cost: 220_000,
    requires: ['cluster_3'],
    shadyPoints: 3,
    tier: 3,
    branch: 0,
  },
  {
    id: 'cluster_5',
    path: 'g',
    name: 'Fünf-Zellen-Bunker',
    description:
      'Max: 5 Zellen (×5 Ertrag, Miete ×2,1). Ohne das bleibt der Bunker ein teures Meme.',
    cost: 650_000,
    requires: ['cluster_3', 'lueftung_shared'],
    shadyPoints: 4,
    tier: 3,
    branch: 1,
    unlockAtMitglieder: 3000,
  },
  {
    id: 'mariana_cluster_ops',
    path: 'g',
    name: 'Cluster-Ops Mariana',
    description:
      'Meisterklasse: Cluster-Miete −15 %, +1 Zellen-Effizienz, Stammtisch-Bonus. Ökosystem™.',
    cost: 1_200_000,
    requires: ['cluster_5', 'zellenplan_chaos', 'baurecht_grau'],
    shadyPoints: 5,
    tier: 4,
    branch: 0,
    unlockAtMitglieder: 4000,
  },

  // ─── Pfad H · Akquise (Mariana-Funnel) ───
  {
    id: 'aq_whatsapp',
    path: 'h',
    name: 'WhatsApp „Plätze frei“',
    description:
      'Akquise-CD −10 %. Status: „Noch Plätze frei (wirklich).“ Spoiler: Aufnahmestopp.',
    cost: 9_500,
    shadyPoints: 1,
    tier: 0,
    branch: 0,
  },
  {
    id: 'aq_beitritt',
    path: 'h',
    name: 'Erste Zahlung = Mitglied',
    description:
      'Token-Voraus +35 %. Neues Modell: ohne Sofortzahlung keine Mitgliedschaft. Fair. Für uns.',
    cost: 11_000,
    shadyPoints: 1,
    tier: 0,
    branch: 1,
  },
  {
    id: 'flyer_plaetze',
    path: 'h',
    name: 'Flyer „Plätze frei“',
    description:
      'Akquise-CD −8 %. Flyer lügt freundlich – Aufnahmestopp steht klein hinten.',
    cost: 6_500,
    shadyPoints: 1,
    tier: 0,
    branch: 2,
  },
  {
    id: 'aq_schnell',
    path: 'h',
    name: 'Türsteher mit Klemmbrett',
    description:
      'CD −15 %. Wer zögert, steht auf der Liste – „nur zur Sicherheit / Umstrukturierung.“',
    cost: 28_000,
    requires: ['aq_whatsapp'],
    shadyPoints: 2,
    tier: 1,
    branch: 0,
  },
  {
    id: 'aq_token2',
    path: 'h',
    name: 'Jahresbeitrag im Kleingedruckten',
    description:
      'Akquise-Token +40 %. Rechnung vor Willkommenspaket. Tokens ≠ Geld, Zahlung = Pflicht.',
    cost: 32_000,
    requires: ['aq_beitritt'],
    shadyPoints: 2,
    tier: 1,
    branch: 1,
  },
  {
    id: 'aq_fuenfer',
    path: 'h',
    name: 'Gruppenanmeldung',
    description:
      '12 % Chance auf 5er-Akquise. Fünf Freunde, ein Formular, eine Ausrede für die Warteliste.',
    cost: 75_000,
    requires: ['aq_schnell', 'aq_token2'],
    shadyPoints: 2,
    tier: 2,
    branch: 0,
  },
  {
    id: 'aq_cd3',
    path: 'h',
    name: 'Cold-Call „soziales Projekt“',
    description:
      'CD −18 %. Skript S.1: „Haben Sie schon von unserem bundesweiten Ökosystem gehört?“',
    cost: 70_000,
    requires: ['aq_schnell'],
    shadyPoints: 2,
    tier: 2,
    branch: 1,
  },
  {
    id: 'aq_fuenfer2',
    path: 'h',
    name: 'Busladung Probemitglieder',
    description:
      '+18 % 5er-Chance. Bus hält „zufällig“ vor dem CSC – voll rein, Tokens raus.',
    cost: 160_000,
    requires: ['aq_fuenfer'],
    shadyPoints: 3,
    tier: 3,
    branch: 0,
  },
  {
    id: 'aq_illegal',
    path: 'h',
    name: 'Illegale Plakatierung',
    description:
      'Auto-Akquise ~alle 18 Min (Chance): voller Klick-Trigger inkl. Token/5er. StA liest mit.',
    cost: 190_000,
    requires: ['aq_cd3', 'aq_fuenfer'],
    shadyPoints: 3,
    tier: 3,
    branch: 1,
  },
  {
    id: 'aq_spam',
    path: 'h',
    name: 'Dark-Social Kampagne',
    description:
      'Auto-Akquise −35 % Intervall, mehr Verdacht. Beitritts-Token bleiben heilig.',
    cost: 320_000,
    requires: ['aq_illegal'],
    shadyPoints: 3,
    tier: 4,
    branch: 1,
  },
  {
    id: 'aq_mariana_funnel',
    path: 'h',
    name: 'Mariana-Funnel',
    description:
      'Meisterklasse: kürzerer CD, mehr Token, höhere 5er, schnellere Auto-Akquise. Community first.™',
    cost: 750_000,
    requires: ['aq_fuenfer2', 'aq_spam'],
    shadyPoints: 5,
    tier: 4,
    branch: 0,
    unlockAtMitglieder: 4000,
  },
  {
    id: 'aq_imperium_welle',
    path: 'h',
    name: 'Flächendeckende Akquise',
    description:
      'Empire-Welle: mehrere CSCs gleichzeitig, deutlich mehr Beitritte pro Impuls – skaliert mit Club-Anzahl. Ohne diesen Skill bleibt Akquise bei 1–2 Mitgl. pro Klick.',
    cost: 2_400_000,
    requires: ['aq_mariana_funnel'],
    shadyPoints: 6,
    tier: 5,
    branch: 0,
    unlockAtMitglieder: 5000,
  },
]

export const SHADY_PATH_LABELS: Record<ShadyPath, { title: string; short: string; color: string }> = {
  a: { title: 'Services / GmbH-Geflecht', short: 'GmbH', color: '#10b981' },
  b: { title: 'Büro / KnospenDoc', short: 'Büro', color: '#f59e0b' },
  c: { title: 'Konten & Cover', short: 'Cover', color: '#a855f7' },
  d: { title: 'Malta Holding', short: 'Malta', color: '#38bdf8' },
  e: { title: 'Vorstand & Mute', short: 'Lead', color: '#f472b6' },
  f: { title: 'Anbau „Selbstkosten“', short: 'Grow', color: '#86efac' },
  g: { title: 'Zellen / Cluster', short: 'Cluster', color: '#fca5a5' },
  h: { title: 'Akquise-Funnel', short: 'Akquise', color: '#fdba74' },
}

/** Akquise-Cooldown-Multiplikator (Skills; Empire-CD nur mit Flächendeckend). */
export function akquiseCooldownMult(shadyOwned: string[], cscCount = 1): number {
  let m = 1
  if (shadyOwned.includes('click_desk')) m *= 0.75
  if (shadyOwned.includes('aq_whatsapp')) m *= 0.9
  if (shadyOwned.includes('flyer_plaetze')) m *= 0.92
  if (shadyOwned.includes('aq_schnell')) m *= 0.85
  if (shadyOwned.includes('aq_cd3')) m *= 0.82
  if (shadyOwned.includes('aq_mariana_funnel')) m *= 0.9
  if (hasAkquiseEmpireWave(shadyOwned)) {
    const extra = Math.max(0, Math.floor(cscCount) - 1)
    m *= Math.max(0.65, 1 - extra * RATES.akquiseCooldownPerExtraCsc)
  }
  return Math.max(0.28, m)
}

/** Token-/Geld-Multiplikator bei Akquise-Klick. */
export function akquiseTokenMult(shadyOwned: string[]): number {
  let m = 1
  if (shadyOwned.includes('tokenupsell')) m *= 2
  if (shadyOwned.includes('aq_beitritt')) m *= 1.35
  if (shadyOwned.includes('aq_token2')) m *= 1.4
  if (shadyOwned.includes('aq_mariana_funnel')) m *= 1.15
  return m
}

/** Chance auf großen Akquise-Hit (Skill; Empire-Bonus nur mit Flächendeckend). */
export function akquiseFiveChance(shadyOwned: string[], cscCount = 1): number {
  let c = 0
  if (shadyOwned.includes('aq_fuenfer')) c += 0.12
  if (shadyOwned.includes('aq_fuenfer2')) c += 0.18
  if (shadyOwned.includes('aq_mariana_funnel')) c += 0.08
  if (hasAkquiseEmpireWave(shadyOwned)) {
    c += Math.max(0, Math.floor(cscCount) - 1) * RATES.akquiseFivePerExtraCsc
  }
  return Math.min(RATES.akquiseFiveChanceCap, c)
}

/** Mitglieder-Spanne pro Hit – Empire-Bonus nur mit Flächendeckend. */
export function akquiseMemberRange(
  cscCount: number,
  finanzhaiLevel: number,
  shadyOwned: string[] = [],
): { min: number; max: number } {
  const empire = hasAkquiseEmpireWave(shadyOwned)
  const extra = empire ? Math.max(0, Math.floor(cscCount) - 1) : 0
  const bonus = Math.floor(extra * RATES.akquiseMembersPerExtraCsc)
  const min = RATES.clickMitgliederMin + Math.floor(bonus / 2)
  const max =
    RATES.clickMitgliederMax + Math.floor(Math.max(0, finanzhaiLevel) / 3) + bonus
  return { min: Math.max(1, min), max: Math.max(min, max) }
}

/** Kritischer Hit: Basis 5; wächst nur mit Flächendeckend. */
export function akquiseCriticalSize(cscCount: number, shadyOwned: string[] = []): number {
  if (!hasAkquiseEmpireWave(shadyOwned)) return 5
  return Math.min(12, 5 + Math.floor(Math.max(0, Math.floor(cscCount) - 1) / 3))
}

/** Multi-Club-Hits nur mit Flächendeckend; sonst immer 1. */
export function akquiseHitCount(cscCount: number, shadyOwned: string[] = []): number {
  if (!hasAkquiseEmpireWave(shadyOwned)) return 1
  return 1 + Math.floor(Math.max(0, Math.floor(cscCount) - 1) / RATES.akquiseHitEveryNCscs)
}

/** Vorstandskandidaten-Chance skaliert mit CSC-Anzahl. */
export function vorstandKandidatChanceFor(cscCount: number, radar: boolean): number {
  const extra = Math.max(0, Math.floor(cscCount) - 1)
  let c = RATES.vorstandKandidatChance * (1 + extra * RATES.vorstandKandidatPerExtraCsc)
  if (radar) c *= RATES.scoutRadarKandidatMult
  return Math.min(RATES.vorstandKandidatChanceCap, c)
}

/** NPCs pro Scout-Treffer (mehr Clubs → breiteres Netz). */
export function scoutBatchSize(cscCount: number): number {
  const extra = Math.floor(Math.max(0, Math.floor(cscCount) - 1) / RATES.scoutBatchEveryNCscs)
  return Math.min(
    RATES.scoutBatchMaxEmpire,
    Math.max(RATES.scoutBatchMin, RATES.scoutBatchMin + extra),
  )
}

/** Passiv-Scout-Intervall etwas kürzer mit größerem Empire. */
export function scoutIntervalEmpireMult(cscCount: number): number {
  const extra = Math.max(0, Math.floor(cscCount) - 1)
  return Math.max(0.55, 1 - extra * RATES.scoutIntervalPerExtraCsc)
}

export function illegalAdIntervalMs(shadyOwned: string[], cscCount = 1): number {
  let ms = RATES.illegalAdIntervalMs
  if (shadyOwned.includes('aq_spam')) ms *= RATES.illegalAdIntervalSpamMult
  if (shadyOwned.includes('aq_mariana_funnel')) ms *= RATES.illegalAdIntervalFunnelMult
  const extra = Math.max(0, Math.floor(cscCount) - 1)
  ms *= Math.max(0.55, 1 - extra * 0.03)
  return Math.max(5 * 60 * 1000, ms)
}

/** Parallele CSC-Zellen in Hallen (Pfad Cluster). */
export function clusterCellCount(shadyOwned: string[]): number {
  if (shadyOwned.includes('cluster_5')) return 5
  if (shadyOwned.includes('cluster_3')) return 3
  if (shadyOwned.includes('cluster_1')) return 1
  return 0
}

/** Miete-Multiplikator für geclusterte Hallen (deutlich unter Zellenzahl). */
export function clusterRentMult(cells: number): number {
  if (cells <= 1) return 1
  if (cells === 3) return 1.55
  if (cells >= 5) return 2.1
  return 1 + (cells - 1) * 0.35
}

export type CscManager = 'none' | 'player' | 'loyal' | 'ki'

export function cscFoundCost(ownedCount: number): number {
  return Math.floor(RATES.cscBaseFoundCost * Math.pow(RATES.cscFoundCostScale, ownedCount))
}

export interface CityDef {
  id: string
  name: string
  region: string
  baseMembers: number
}

export const CITIES: CityDef[] = [
  { id: 'goettingen', name: 'Göttingen', region: 'Niedersachsen', baseMembers: 40 },
  { id: 'worms', name: 'Worms', region: 'Rheinland-Pfalz', baseMembers: 28 },
  { id: 'berlin', name: 'Berlin', region: 'Berlin', baseMembers: 90 },
  { id: 'muenchen', name: 'München', region: 'Bayern', baseMembers: 70 },
  { id: 'hamburg', name: 'Hamburg', region: 'Hamburg', baseMembers: 65 },
  { id: 'koeln', name: 'Köln', region: 'NRW', baseMembers: 60 },
  { id: 'frankfurt', name: 'Frankfurt', region: 'Hessen', baseMembers: 55 },
  { id: 'leipzig', name: 'Leipzig', region: 'Sachsen', baseMembers: 45 },
  { id: 'dresden', name: 'Dresden', region: 'Sachsen', baseMembers: 42 },
  { id: 'stuttgart', name: 'Stuttgart', region: 'Baden-Württemberg', baseMembers: 50 },
  { id: 'hannover', name: 'Hannover', region: 'Niedersachsen', baseMembers: 48 },
  { id: 'bremen', name: 'Bremen', region: 'Bremen', baseMembers: 35 },
  { id: 'nuernberg', name: 'Nürnberg', region: 'Bayern', baseMembers: 44 },
  { id: 'dortmund', name: 'Dortmund', region: 'NRW', baseMembers: 46 },
  { id: 'essen', name: 'Essen', region: 'NRW', baseMembers: 43 },
  { id: 'duesseldorf', name: 'Düsseldorf', region: 'NRW', baseMembers: 52 },
  { id: 'mannheim', name: 'Mannheim', region: 'Baden-Württemberg', baseMembers: 38 },
  { id: 'karlsruhe', name: 'Karlsruhe', region: 'Baden-Württemberg', baseMembers: 36 },
  { id: 'freiburg', name: 'Freiburg', region: 'Baden-Württemberg', baseMembers: 34 },
  { id: 'kiel', name: 'Kiel', region: 'Schleswig-Holstein', baseMembers: 30 },
  { id: 'rostock', name: 'Rostock', region: 'Mecklenburg-Vorpommern', baseMembers: 26 },
  { id: 'erfurt', name: 'Erfurt', region: 'Thüringen', baseMembers: 32 },
  { id: 'magdeburg', name: 'Magdeburg', region: 'Sachsen-Anhalt', baseMembers: 31 },
  { id: 'saarbruecken', name: 'Saarbrücken', region: 'Saarland', baseMembers: 27 },
  { id: 'augsburg', name: 'Augsburg', region: 'Bayern', baseMembers: 33 },
  { id: 'wuerzburg', name: 'Würzburg', region: 'Bayern', baseMembers: 29 },
  { id: 'regensburg', name: 'Regensburg', region: 'Bayern', baseMembers: 28 },
  { id: 'mainz', name: 'Mainz', region: 'Rheinland-Pfalz', baseMembers: 37 },
  { id: 'wiesbaden', name: 'Wiesbaden', region: 'Hessen', baseMembers: 39 },
  { id: 'bonn', name: 'Bonn', region: 'NRW', baseMembers: 41 },
]

/** Generiert bis zu MAX_ZWEIGVEREINE Stadt-Slots (Wiederholung mit Index). */
export function getBranchSlot(index: number): CityDef {
  const base = CITIES[index % CITIES.length]
  const wave = Math.floor(index / CITIES.length)
  if (wave === 0) return base
  return {
    id: `${base.id}-${wave + 1}`,
    name: `${base.name} ${wave + 1}`,
    region: base.region,
    baseMembers: Math.max(15, Math.floor(base.baseMembers * (0.7 - wave * 0.05))),
  }
}

export function getCscSlot(index: number): CityDef {
  const slot = getBranchSlot(index + 3) // offset so first CSC isn't always Göttingen clone
  return {
    ...slot,
    id: `csc-${slot.id}`,
    name: `CSC ${slot.name}`,
    baseMembers: Math.max(RATES.cscBaseMembers, Math.floor(slot.baseMembers * 0.7)),
  }
}

export type CrisisKind = 'crisis' | 'good' | 'flavor'

export type CrisisId =
  | 'stammtisch'
  | 'presse'
  | 'durchsuchung'
  | 'labor'
  | 'austritt'
  // gut (kleiner Plus)
  | 'dank_folie'
  | 'mietvergessen'
  | 'ueberzahler'
  | 'rival_pr'
  | 'trim_glueck'
  | 'finanzaufsicht_nick'
  // flavor (kein Effekt, nur Satire)
  | 'zehnseiter'
  | 'anwalt_mute'
  | 'holding_q3'
  | 'token_sermon'
  | 'plaetze_frei'
  | 'folie_180'
  | 'auszug_mai'
  | 'stimmgewicht'
  | 'nda_pingpong'
  | 'rundmail_freigabe'
  | 'bahnhofsviertel_showroom'
  | 'northdata_drop'
  | 'passwort_pingpong'
  | 'mediationskarussell'
  | 'inkasso_warmup'
  | 'lizenz_vs_abgabe'
  | 'app_friedhof'
  // fascism / autoritäre Satire (schwarzer Humor)
  | 'fuehrerprinzip_light'
  | 'gleichschaltung_roles'
  | 'mute_als_ordnung'
  | 'linientreue_vor_hirn'
  | 'braune_folie'
  | 'einheit_disziplin_beitrag'
  | 'kritik_ist_verrat'
  | 'marschbefehl_stammtisch'

/** Flavor-Events mit autoritärer Satire — ab Shady-Welle 2, Gewichtung steigt mit shadyLevel. */
export const FASCISM_FLAVOR_IDS: readonly CrisisId[] = [
  'fuehrerprinzip_light',
  'gleichschaltung_roles',
  'mute_als_ordnung',
  'linientreue_vor_hirn',
  'braune_folie',
  'einheit_disziplin_beitrag',
  'kritik_ist_verrat',
  'marschbefehl_stammtisch',
] as const

export type CrisisEffect =
  | 'trust+'
  | 'trust-'
  | 'verdacht-'
  | 'verdacht+'
  | 'kasse-'
  | 'kasse+'
  | 'privat-'
  | 'privat+'
  | 'vorrat+'
  | 'ignore'
  | 'noop'

export interface CrisisDef {
  id: CrisisId
  /** crisis = Risiko, good = kleiner Bonus, flavor = reiner Stammtisch-Humor */
  kind: CrisisKind
  title: string
  body: string
  countdownSec: number
  choices: {
    id: string
    label: string
    effect: CrisisEffect
    value: number
  }[]
}

export const CRISES: CrisisDef[] = [
  // ─── Krisen ───
  {
    id: 'stammtisch',
    kind: 'crisis',
    title: 'Discord-Stammtisch eskaliert',
    body: '130+ im Voice. Jemand fragt nach Darlehen und Kontoauszügen. Mute-Button glüht.',
    countdownSec: 28,
    choices: [
      { id: 'versprechen', label: '„Community-Holding irgendwann™“', effect: 'trust+', value: 8 },
      { id: 'abschalten', label: 'Voice „technisch“ beenden', effect: 'trust-', value: 12 },
      { id: 'zahlen', label: 'Schein-Excel teilen (−Kasse)', effect: 'kasse-', value: 2_000 },
    ],
  },
  {
    id: 'presse',
    kind: 'crisis',
    title: 'Presse-Anfrage',
    body: 'Lokalblatt fragt: Services-GmbH, Hallenmieten, „Wo ist das Geld hin?“ Deadline: heute Abend.',
    countdownSec: 35,
    choices: [
      { id: 'pr', label: 'Offener Brief (−Verdacht leicht)', effect: 'verdacht-', value: 4 },
      { id: 'ignorieren', label: 'Ignorieren', effect: 'verdacht+', value: 10 },
      { id: 'anzeige', label: 'Gegenanzeige (−Privat)', effect: 'privat-', value: 5_000 },
    ],
  },
  {
    id: 'durchsuchung',
    kind: 'crisis',
    title: 'Durchsuchung durch Staatsanwaltschaft',
    body: 'Es klopft. Ordner, USB, Beraterkonto – und die Frage, wer überhaupt Vollmacht hat.',
    countdownSec: 22,
    choices: [
      { id: 'anwalt', label: 'Anwalt vorschicken (−Kasse)', effect: 'kasse-', value: 15_000 },
      { id: 'kooperieren', label: 'Kooperieren (Vertrauen−)', effect: 'trust-', value: 20 },
      { id: 'schreddern', label: '„Aufräumen“ (−Privat, StA+)', effect: 'privat-', value: 25_000 },
    ],
  },
  {
    id: 'labor',
    kind: 'crisis',
    title: 'Laborbericht: Schimmel',
    body: 'Eine Charge ist durch. Das Labor will den Bericht an Behörden weiterleiten.',
    countdownSec: 30,
    choices: [
      { id: 'vertuschen', label: 'Bericht „verlieren“', effect: 'verdacht+', value: 8 },
      { id: 'recall', label: 'Rückruf & Entschuldigung (−Kasse)', effect: 'kasse-', value: 6_000 },
      { id: 'schweigen', label: 'Aussitzen', effect: 'trust-', value: 15 },
    ],
  },
  {
    id: 'austritt',
    kind: 'crisis',
    title: 'Massenaustritts-Drohung',
    body: 'Eine WhatsApp-Gruppe organisiert den Exitus. Inkasso wartet schon.',
    countdownSec: 26,
    choices: [
      { id: 'rabatt', label: '„Treuebonus“ (−Kasse)', effect: 'kasse-', value: 4_000 },
      { id: 'inkasso', label: 'Inkasso losschicken', effect: 'trust-', value: 10 },
      { id: 'stammtisch2', label: 'Notfall-Stammtisch', effect: 'trust+', value: 6 },
    ],
  },

  // ─── Kleine Positive ───
  {
    id: 'dank_folie',
    kind: 'good',
    title: 'Jemand hat die Folie verstanden',
    body: 'Ein Mitglied schreibt: „Tokens sind kein Geld – danke für die Klarheit.“ Chat klatscht. Selten.',
    countdownSec: 24,
    choices: [
      { id: 'demut', label: 'Demütig nicken (+Vertrauen)', effect: 'trust+', value: 5 },
      { id: 'upsell', label: 'Sofort Jahresbeitrag erwähnen (+Kasse klein)', effect: 'kasse+', value: 350 },
      { id: 'screenshot', label: 'Screenshot ins Vorstandschannel', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'mietvergessen',
    kind: 'good',
    title: 'Vermieter vergisst die Rechnung',
    body: 'Die Hallenmiete ist „irgendwo in der Post“. Services-GmbH schweigt höflich mit.',
    countdownSec: 22,
    choices: [
      { id: 'einloesen', label: 'Still genießen (+Kasse)', effect: 'kasse+', value: 1_200 },
      { id: 'erinnern', label: 'Freundlich erinnern', effect: 'noop', value: 0 },
      { id: 'gutschrift', label: 'Als „Rabatt“ verbuchen (+Privat klein)', effect: 'privat+', value: 400 },
    ],
  },
  {
    id: 'ueberzahler',
    kind: 'good',
    title: 'Freiwilliger Überzahler',
    body: 'Jemand zahlt mehr als den Mindestbeitrag „für die Community“. Tokens bleiben natürlich kein Geld.',
    countdownSec: 20,
    choices: [
      { id: 'kasse_rein', label: 'In die Vereinskasse', effect: 'kasse+', value: 280 },
      { id: 'danke', label: 'Öffentlich danken (+Vertrauen)', effect: 'trust+', value: 4 },
      { id: 'beispiel', label: 'Als Best Practice posten', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'rival_pr',
    kind: 'good',
    title: 'Rivalen-PR kracht',
    body: 'Ein anderer Club tweetet peinliche Zahlen. Kurz bist du nicht die schlechteste Headline.',
    countdownSec: 22,
    choices: [
      { id: 'leise', label: 'Leise freuen (−Verdacht)', effect: 'verdacht-', value: 3 },
      { id: 'retweet', label: '„Wir machen das anders“ posten (+Vertrauen)', effect: 'trust+', value: 3 },
      { id: 'ignor', label: 'Ignorieren', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'trim_glueck',
    kind: 'good',
    title: 'Überraschungs-Trim',
    body: 'Im Puffer lag noch „Schwund“, der keiner war. Jemand hat falsch etikettiert – zu eurem Vorteil.',
    countdownSec: 20,
    choices: [
      { id: 'einbuchen', label: 'Einbuchen (+Vorrat)', effect: 'vorrat+', value: 45 },
      { id: 'feier', label: 'Im Stammtisch erwähnen (+Vertrauen)', effect: 'trust+', value: 3 },
      { id: 'still', label: 'Still einstecken', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'finanzaufsicht_nick',
    kind: 'good',
    title: 'Finanzaufsicht nickt zur Folie',
    body: 'Zustimmungsvorbehalt „in Arbeit“, PowerPoint ausreichend. Niemand will die Excel-Datei.',
    countdownSec: 24,
    choices: [
      { id: 'durchatmen', label: 'Durchatmen (−Verdacht)', effect: 'verdacht-', value: 5 },
      { id: 'nachlegen', label: 'Noch eine Folie nachschieben', effect: 'noop', value: 0 },
      { id: 'kasse_bonus', label: '„Prüfungsrückstellung“ auflösen (+Kasse)', effect: 'kasse+', value: 800 },
    ],
  },

  // ─── Flavor / kein Effekt ───
  {
    id: 'zehnseiter',
    kind: 'flavor',
    title: 'Der Zehnseiter kursiert',
    body: 'Im Discord landet ein anonymes PDF: Satzung noch nicht im Register, also seien die anderen gar nicht im Amt. Niemand liest Seite 7.',
    countdownSec: 18,
    choices: [
      { id: 'ablage', label: 'In #offtopic speichern', effect: 'noop', value: 0 },
      { id: 'emoji', label: 'Nur mit 👀 reagieren', effect: 'noop', value: 0 },
      { id: 'lesen', label: '„Hab’s gelesen“ lügen', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'anwalt_mute',
    kind: 'flavor',
    title: 'Anwalt verlässt den Voice',
    body: 'Mitten im Satz zu den Darlehensverträgen: Disconnect. Später: Mandatsniederlegung per DM.',
    countdownSec: 16,
    choices: [
      { id: 'wave', label: 'Winken ins Leere', effect: 'noop', value: 0 },
      { id: 'next', label: 'Nächsten Anwalt googeln', effect: 'noop', value: 0 },
      { id: 'ki', label: '„KI kann das auch“ flüstern', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'holding_q3',
    kind: 'flavor',
    title: '„Wann kommt die Community-Holding?“',
    body: 'Klassiker im Chat. Antwort seit Monaten: Q3. Welches Q3, fragt niemand mehr.',
    countdownSec: 16,
    choices: [
      { id: 'q3', label: '„Q3“ antworten', effect: 'noop', value: 0 },
      { id: 'stiftung', label: 'Stiftung oder Genossenschaft andeuten', effect: 'noop', value: 0 },
      { id: 'thread', label: 'Alten Thread verlinken', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'token_sermon',
    kind: 'flavor',
    title: 'Token-Predigt (40 Min)',
    body: 'Erneut: Tokens sind kein Geld, kein Gutschein, nicht auszahlbar, verfallen beim Austritt. Der Chat scrollt weiter.',
    countdownSec: 18,
    choices: [
      { id: 'amen', label: '„Amen“ in den Chat', effect: 'noop', value: 0 },
      { id: 'clip', label: 'Als Clip speichern', effect: 'noop', value: 0 },
      { id: 'mute', label: 'Channel stummschalten', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'plaetze_frei',
    kind: 'flavor',
    title: 'Status: „Noch Plätze frei“',
    body: 'Während der Aufnahmestopp-Seite. Der Broadcast läuft trotzdem. Umstrukturierung, sagt man.',
    countdownSec: 15,
    choices: [
      { id: 'status', label: 'Status so lassen', effect: 'noop', value: 0 },
      { id: 'update', label: '„Wirklich“ hinter dem Status ergänzen', effect: 'noop', value: 0 },
      { id: 'screenshot', label: 'Screenshot für später', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'folie_180',
    kind: 'flavor',
    title: 'Neue Folie: 180 × 500',
    body: 'Vision unverändert. Pfeile nach oben. Keine Ist-Zahlen. Applaus in der Vorschau-Reaktion.',
    countdownSec: 15,
    choices: [
      { id: 'pfeil', label: 'Pfeil animieren lassen', effect: 'noop', value: 0 },
      { id: 'archiv', label: 'Zur Vision-Map legen', effect: 'noop', value: 0 },
      { id: 'tee', label: 'Tee holen', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'auszug_mai',
    kind: 'flavor',
    title: 'Mai-Kontoauszüge gesucht',
    body: '„Werden gesichert.“ Seit Wochen. Irgendwo zwischen Keller und Postfach.',
    countdownSec: 16,
    choices: [
      { id: 'suchen', label: 'Weiter suchen lassen', effect: 'noop', value: 0 },
      { id: 'ordner', label: 'Neuen Ordner „Mai_final_v3“ anlegen', effect: 'noop', value: 0 },
      { id: 'spaeter', label: 'Auf nächste Delegiertenversammlung verschieben', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'stimmgewicht',
    kind: 'flavor',
    title: 'Debatte: zwei Fünfunddreißigstel',
    body: 'Gründungsmitglieder-Stimmen. Jemand zeichnet ein Tortendiagramm. Discord crasht kurz.',
    countdownSec: 17,
    choices: [
      { id: 'kuchen', label: 'Torte posten', effect: 'noop', value: 0 },
      { id: 'satzung', label: 'Satzung zitieren ohne zu lesen', effect: 'noop', value: 0 },
      { id: 'pause', label: 'Breakout-Room vorschlagen', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'nda_pingpong',
    kind: 'flavor',
    title: 'NDA-Pingpong im DM',
    body: 'Jemand droppt ein NDA-PDF. Niemand unterschreibt, alle sagen „spannend“, drei Leute fragen nach Kontext.',
    countdownSec: 16,
    choices: [
      { id: 'download', label: 'Herunterladen und nie öffnen', effect: 'noop', value: 0 },
      { id: 'anwalt', label: 'An Anwalt schicken (der gerade offline ist)', effect: 'noop', value: 0 },
      { id: 'thread', label: 'Thread starten und sofort muten', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'rundmail_freigabe',
    kind: 'flavor',
    title: 'Rundmail in der Freigabehölle',
    body: 'Die Mail ist fertig. Es fehlen nur noch 4 Freigaben, 2 Formulierungsrunden und ein finaler „Q3“-Segen.',
    countdownSec: 18,
    choices: [
      { id: 'warten', label: 'Auf Freigabe warten', effect: 'noop', value: 0 },
      { id: 'kuerzen', label: 'Auf „Hallo“ kürzen', effect: 'noop', value: 0 },
      { id: 'entwurf', label: 'Als Entwurf von 2027 markieren', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'bahnhofsviertel_showroom',
    kind: 'flavor',
    title: 'Bahnhofsviertel-Showroom',
    body: 'Perfekte Immobilie ist da, aber der Vorstand will „mehr Präsenz“. Logik verliert gegen Sichtbarkeit.',
    countdownSec: 17,
    choices: [
      { id: 'praesenz', label: '„Präsenz“ auf die Folie schreiben', effect: 'noop', value: 0 },
      { id: 'karte', label: 'Bubatzkarte ignorieren', effect: 'noop', value: 0 },
      { id: 'tour', label: 'Besichtigung ohne Entscheidung', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'northdata_drop',
    kind: 'good',
    title: 'Northdata-Drop um 23:09',
    body: 'Im Chat tauchen Gründungsdaten auf. Für fünf Minuten sind alle überraschend sachlich.',
    countdownSec: 20,
    choices: [
      { id: 'screenshot', label: 'Screenshot sichern (+Vertrauen)', effect: 'trust+', value: 4 },
      { id: 'abheften', label: 'Als „interne Transparenz“ abheften (+Kasse klein)', effect: 'kasse+', value: 420 },
      { id: 'weiter', label: 'Direkt zurück zur Satire', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'passwort_pingpong',
    kind: 'flavor',
    title: 'Passwort-Pingpong im Backoffice',
    body: 'Drei Leute fragen nach Zugang, zwei schicken alte Mails, einer ruft „ich bin dumm und hab’s nicht gespeichert“.',
    countdownSec: 16,
    choices: [
      { id: 'pn', label: 'Per PN schicken', effect: 'noop', value: 0 },
      { id: 'morgen', label: '„Mach ich morgen fertig“', effect: 'noop', value: 0 },
      { id: 'archiv', label: 'Im Audioarchiv nachsehen', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'mediationskarussell',
    kind: 'flavor',
    title: 'Wirtschaftsmediations-Karussell',
    body: 'Alle finden Mediation „richtig gut“. Niemand weiß, wer den Termin wirklich bucht.',
    countdownSec: 17,
    choices: [
      { id: 'vorschlagen', label: 'Nochmals vorschlagen', effect: 'noop', value: 0 },
      { id: 'finanzaufsicht', label: 'An Finanzaufsicht weiterreichen', effect: 'noop', value: 0 },
      { id: 'meeting', label: 'Erstmal weiteres Meeting planen', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'inkasso_warmup',
    kind: 'flavor',
    title: 'Mahnwesen-Warmup',
    body: 'Im Vorstand heißt es: „Das ist nur Erinnerung“. Im Footer steht bereits das Inkasso-Powerup.',
    countdownSec: 18,
    choices: [
      { id: 'freundlich', label: 'Freundlich formulieren', effect: 'noop', value: 0 },
      { id: 'juristisch', label: 'Juristisch aufblasen', effect: 'noop', value: 0 },
      { id: 'eskalieren', label: '„Letzter erster Schritt“ posten', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'lizenz_vs_abgabe',
    kind: 'good',
    title: 'Lizenz da, Realität später',
    body: 'Die Lizenzmeldung sorgt kurz für Euphorie. Die eigentliche Abgabe bleibt ein Kreativprojekt.',
    countdownSec: 22,
    choices: [
      { id: 'hoffnung', label: 'Hoffnung verkaufen (+Vertrauen)', effect: 'trust+', value: 3 },
      { id: 'nuechtern', label: 'Nüchtern kommunizieren (−Verdacht)', effect: 'verdacht-', value: 2 },
      { id: 'link', label: 'Nur den Newsletter verlinken', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'app_friedhof',
    kind: 'flavor',
    title: 'App-Friedhof Release 1.0',
    body: 'Die Mitglieder-App wird als „Lernschritt“ beerdigt. Das Budget ist jetzt spirituell gebunden.',
    countdownSec: 16,
    choices: [
      { id: 'roadmap', label: 'Neue Roadmap malen', effect: 'noop', value: 0 },
      { id: 'beta', label: 'Als Beta deklarieren', effect: 'noop', value: 0 },
      { id: 'nostalgie', label: 'Alte Screenshots feiern', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'fuehrerprinzip_light',
    kind: 'flavor',
    title: 'Führerprinzip light™',
    body: 'Im Call heißt es: „Ich höre euch alle.“ Dann entscheidet einer. Demokratie war nur Warmup.',
    countdownSec: 18,
    choices: [
      { id: 'klatschen', label: 'Klatschen und nicken', effect: 'noop', value: 0 },
      { id: 'protokoll', label: '„Steht so im Protokoll“', effect: 'noop', value: 0 },
      { id: 'frage', label: 'Eine Frage stellen (Fehler)', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'gleichschaltung_roles',
    kind: 'flavor',
    title: 'Gleichschaltung per Discord-Rollen',
    body: 'Neue Rollen: Linientreu, Sehr linientreu, Darf reden. Die letzte Rolle bleibt leer.',
    countdownSec: 17,
    choices: [
      { id: 'beantragen', label: 'Rolle „Darf reden“ beantragen', effect: 'noop', value: 0 },
      { id: 'emoji', label: 'Mit Emoji-Salve applaudieren', effect: 'noop', value: 0 },
      { id: 'screenshot', label: 'Rollen-Screenshot archivieren', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'mute_als_ordnung',
    kind: 'flavor',
    title: 'Mute-Button als Gewaltenteilung',
    body: 'Kritik kommt. Mute folgt. Ordnung ist wiederhergestellt. Rechtsstaat war gestern, Push-to-talk ist heute.',
    countdownSec: 16,
    choices: [
      { id: 'respekt', label: '„Respektiere die Moderation“', effect: 'noop', value: 0 },
      { id: 'chat', label: 'Im Chat weiter kritisieren', effect: 'noop', value: 0 },
      { id: 'neues_mikro', label: 'Neues Mikro kaufen (hilft nicht)', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'linientreue_vor_hirn',
    kind: 'flavor',
    title: 'Linientreue vor Intelligenz',
    body: 'Die Skillformel ist kein Bug: Wer denkt, bremst. Wer nickt, steigt. Meritokratie hat Feierabend.',
    countdownSec: 19,
    choices: [
      { id: 'nicken', label: 'Intensiv nicken', effect: 'noop', value: 0 },
      { id: 'kurs', label: 'Kurs „Kritisches Denken“ absagen', effect: 'noop', value: 0 },
      { id: 'folie', label: 'Folie „Einheit macht stark“ teilen', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'braune_folie',
    kind: 'flavor',
    title: 'Braune Folie, grüne Caps',
    body: 'Die Rhetorik klingt nach Aufmarsch, das Logo nach Wellness. Marketing nennt das „starke Führung“.',
    countdownSec: 18,
    choices: [
      { id: 'rebrand', label: 'Rebrand auf „starke Community“', effect: 'noop', value: 0 },
      { id: 'archiv', label: 'Folie ins „intern only“-Archiv', effect: 'noop', value: 0 },
      { id: 'teilen', label: 'Trotzdem in die Mitgliedergruppe', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'einheit_disziplin_beitrag',
    kind: 'flavor',
    title: 'Einheit · Disziplin · Jahresbeitrag',
    body: 'Drei Säulen der Bewegung: Gleichschritt im Chat, Schweigen bei Kritik, pünktliche SEPA-Lastschrift.',
    countdownSec: 17,
    choices: [
      { id: 'marsch', label: 'Im Gleichschritt „👍“ spammen', effect: 'noop', value: 0 },
      { id: 'sepa', label: 'SEPA als Treueschwur feiern', effect: 'noop', value: 0 },
      { id: 'lied', label: 'Vereinslied vorschlagen (peinlich)', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'kritik_ist_verrat',
    kind: 'flavor',
    title: 'Kritik ist Verrat (internes Memo)',
    body: 'Wer Transparenz will, ist „zerstörerisch“. Wer zahlt und schweigt, ist „konstruktiv“. Glossar updated.',
    countdownSec: 18,
    choices: [
      { id: 'glossar', label: 'Glossar ausdrucken', effect: 'noop', value: 0 },
      { id: 'schweigen', label: 'Konstruktiv schweigen', effect: 'noop', value: 0 },
      { id: 'fragezeichen', label: 'Ein „?“ tippen und bereuen', effect: 'noop', value: 0 },
    ],
  },
  {
    id: 'marschbefehl_stammtisch',
    kind: 'flavor',
    title: 'Marschbefehl: Stammtisch 19:00',
    body: 'Anwesenheit Pflicht. Meinung optional. Mikrofon nur für Genehmigte. Danach: Siegesfolie und Spendenaufruf.',
    countdownSec: 16,
    choices: [
      { id: 'antreten', label: 'Pünktlich antreten', effect: 'noop', value: 0 },
      { id: 'entschuldigt', label: '„Arbeitsbedingt verhindert“', effect: 'noop', value: 0 },
      { id: 'banner', label: 'Willkommensbanner designen', effect: 'noop', value: 0 },
    ],
  },
]

export const LOG_TEMPLATES = {
  clickWerbung: (n: number, token: number, club?: string) =>
    club
      ? `Akquise: +${n} für ${club}. Token +${token.toFixed(0)} € in die Gesamtvereins-Kasse.`
      : `+${n} Mitglieder angeworben. Token +${token.toFixed(0)} € in die Vereinskasse.`,
  illegalAd: (n: number, club: string, token: number, heat: number, critical?: boolean) =>
    critical
      ? `Auto-Akquise (5er!): +${n} für ${club}, Token +${token.toFixed(0)} €. StA +${heat.toFixed(1)}.`
      : `Auto-Akquise: +${n} für ${club}, Token +${token.toFixed(0)} €. StA +${heat.toFixed(1)}.`,
  clickStammtisch: (v: number) => `Video-Stammtisch: Vertrauen +${v.toFixed(0)} %. Mikrofon aus, Applaus an.`,
  clickSatzung: (p: number) => `Satzungsparagraph umformuliert: +${p} Struktur-Punkt(e).`,
  monthIncome: (fee: number, members: number, softcap?: number) =>
    `Monatsbeiträge: ${members} zahlende Mitgl. → +${fee.toFixed(0)} € Kasse (Volltarif nur bis ${softcap ?? RATES.feeSoftcapMembers}).`,
  siphon: (amount: number, via: string) =>
    `Abschöpfung via ${via}: +${amount.toFixed(0)} € Privatvermögen (Vereinskasse −).`,
  mold: (lost: number) => `Schimmel! ${lost.toFixed(0)} g Charge unbrauchbar. Lüftung war „optimiert“.`,
  harvest: (g: number, room: string) => `Ernte in ${room}: +${g.toFixed(0)} g Vorrat.`,
  distribute: (g: number) => `Ausgabe: ${g.toFixed(0)} g an Mitglieder (Kapazität bewusst eng).`,
  unlockRoom: (name: string) => `Grow-Raum freigeschaltet: ${name}.`,
  relinquishRoom: (name: string, cooldownMin: number) =>
    `${name} abgemietet. Keine Miete mehr – Neu-Anmieten erst in ~${cooldownMin.toFixed(0)} Min. Kaution? Fehlanzeige.`,
  unlockStrain: (name: string) => `Sorte freigeschaltet: ${name}.`,
  hire: (name: string) => `Eingestellt: ${name}. Lohn läuft über die Vereinskasse.`,
  fireStaff: (name: string) =>
    `Scheinvertrag beendet: ${name}. Kein Lohn mehr – Einstellungsgebühr bleibt weg.`,
  shady: (name: string) => `GmbH-Upgrade aktiv: ${name}. Das Geflecht verdichtet sich.`,
  branch: (city: string) => `Verein gegründet: ${city}. Strohmann und Vorstand optional.`,
  strohmann: (city: string) => `Strohmann in ${city} eingesetzt. Haftung lokal, Cashflow zentral.`,
  cscFound: (name: string) => `Neuer Verein gegründet: ${name}.`,
  cscLoyal: (name: string, npc?: string) =>
    npc
      ? `Linientreuer Vorstand ${npc} übernimmt ${name}. Treu, nicht zu schlau.`
      : `Linientreuer Vorstand in ${name} vereidigt.`,
  cscKi: (name: string) =>
    `KI-Agent übernimmt ${name}. Kein geeigneter linientreuer Mensch – Algorithmus springt ein.`,
  scout: (names: string) => `Passiv-Scout: entdeckt ${names}.`,
  scoutMiss: () => `Passiv-Scout: diesmal niemand Brauchbares in der Mitgliedschaft.`,
  manualScout: (names: string) => `Manuell-Scout: entdeckt ${names}.`,
  manualScoutMiss: () => `Manuell-Scout: diesmal niemand – Klemmbrett bleibt leer.`,
  scoutDismiss: (_name: string, flavor: string, trust: number, verdacht: number) =>
    `${flavor} (Vertrauen −${trust} %, StA +${verdacht}).`,
  assignNpc: (name: string, role: string) => `${name} positioniert als ${role}.`,
  maltaFee: (amount: number) => `Malta Members Holding: +${amount.toFixed(0)} € Servicegebühren → Privat.`,
  victory: () => `Ziel erreicht: 1 Mrd. Privatvermögen. Das Geflecht spannt über das Land.`,
  lawyerQuit: () =>
    'Vereins-Anwalt legt Mandat nieder: „Das überschreitet meine Compliance-Grenze.“',
  crisis: (title: string) => `Krise: ${title}`,
  eventGood: (title: string) => `Gute Nachricht: ${title}`,
  eventFlavor: (title: string) => `Stammtisch-Moment: ${title}`,
  crisisResolved: (title: string, choice: string) => `Krise entschärft (${title}): ${choice}`,
  eventResolved: (title: string, choice: string) => `Event „${title}“: ${choice}`,
  crisisTimeout: (title: string) => `Keine Reaktion auf „${title}“ – Verdacht steigt.`,
  eventTimeout: (title: string) => `„${title}“ verzieht sich von selbst – niemand hat reagiert.`,
  prestige: (level: number, kept: number) =>
    `Abgesetzt. Finanzhai-Level ${level}. Offshore gesichert: ${kept.toFixed(0)} €.`,
  offline: (hours: number) => `Offline-Fortschritt: ${hours.toFixed(1)} Stunden nachgezogen.`,
  inkasso: (amount: number) => `Inkasso: +${amount.toFixed(0)} € Privatvermögen aus „Bearbeitungsgebühren“.`,
} as const

/** Was mit dem Mitglied „passiert“ ist – Zufall, volle Satire (≥20). */
export const DISMISS_FLAVOR: ((name: string) => string)[] = [
  (n) => `${n} hat sich mit dem Vorstand verkracht und ist im Discord stummgeschaltet.`,
  (n) => `${n} wurde „freundlich“ ausgeladen – Mitgliedschaft „pausiert aus organisatorischen Gründen“.`,
  (n) => `${n} ist nach der 3-Stunden-Folienrunde freiwillig gegangen. Offiziell.`,
  (n) => `${n} schreibt jetzt bei einem Rivalen-CSC – „nur zum Vergleichen“.`,
  (n) => `${n} wurde auf die Warteliste gesetzt, obwohl schon drin war. Klassiker.`,
  (n) => `${n} hat die Satzung laut vorgelesen und durfte danach nicht mehr kommen.`,
  (n) => `${n} ist „zu kritischen Fragen“ in die passive Mitgliederverwaltung gerutscht.`,
  (n) => `${n} wurde als „nicht linientreu genug“ markiert und aus dem Voice geschmissen.`,
  (n) => `${n} macht jetzt nur noch „Ehrenamt“ bei einem anderen Verein – laut Stammtisch.`,
  (n) => `${n} hat eine Abmahnung ohne Vertrag bekommen. Kreativ.`,
  (n) => `${n} ist nach dem Token-Workshop nie wieder aufgetaucht.`,
  (n) => `${n} wurde in die „Pause bis auf Weiteres“-Excel-Spalte geschoben.`,
  (n) => `${n} hat sich mit dem Anwalt angelegt und flog schneller als die Gebührenrechnung.`,
  (n) => `${n} ging nach dem Satz „Tokens sind kein Geld“ – weinend, aber leise.`,
  (n) => `${n} ist jetzt „externer Berater ohne Mandat“. Bedeutet: weg.`,
  (n) => `${n} wurde nach Hause geschickt, „bis die Struktur klarer ist“. Spoiler: nie.`,
  (n) => `${n} hat die Halle-Tour abgebrochen und blockiert jetzt die Vereinsnummer.`,
  (n) => `${n} sitzt seit dem Rauswurf nur noch in der Kneipe und erzählt StA-Gerüchte.`,
  (n) => `${n} trinkt sich durch die „Ehrenamtsvergütung“, die nie kam – Alkoholismus light.`,
  (n) => `${n} wurde in den Alkoholismus getrieben: erst Folien, dann Korn, dann „nie wieder CSC“.`,
  (n) => `${n} hängt am Automaten neben dem Vereinsheim und wettert über „die Clique“.`,
  (n) => `${n} hat den Ausweis zerrissen und ruft jetzt jeden Freitag betrunken die Hotline an.`,
  (n) => `${n} ist „freiwillig“ gegangen, nachdem jemand „Mute“ und „Disziplin“ in einen Satz packte.`,
  (n) => `${n} wurde als „Risiko für die Folie“ abgestempelt und aus der Mitgliederakte gelöscht.`,
  (n) => `${n} schreibt bitterböse Reviews: „Verein ok, Führung wie Sekte mit SEPA.“`,
]

export function randomDismissFlavor(name: string): string {
  const fn = DISMISS_FLAVOR[Math.floor(Math.random() * DISMISS_FLAVOR.length)]
  return (fn ?? DISMISS_FLAVOR[0])(name)
}

export function formatEuro(n: number): string {
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(2)} Mio €`
  if (abs >= 10_000) return `${(n / 1_000).toFixed(1)}k €`
  return `${n.toFixed(0)} €`
}

export function formatGrams(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(2)} kg`
  return `${n.toFixed(0)} g`
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n))
}

export function staffCost(def: StaffDef, owned: number): number {
  return Math.floor(def.baseCost * Math.pow(def.costScale, owned))
}
