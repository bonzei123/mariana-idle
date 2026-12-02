/** Alle Balance-Zahlen und Texte – einzige Quelle der Wahrheit. */

export const SAVE_VERSION = 7
export const SAVE_KEY = 'mariana-csc-tycoon-save-v1'
export const TICK_MS = 100
export const MONTH_MS = 90_000 // 90s Realzeit = 1 Spielmonat (langsamer)
export const MAX_OFFLINE_MS = 12 * 60 * 60 * 1000 // 12h
export const AUTOSAVE_MS = 10_000
export const MAX_LOG_ENTRIES = 80
/** Ein Pool: alle lokalen CSCs/Vereine, max. 180. Kein Franchise-Sonderstatus. */
export const MAX_VEREINE = 180
/** @deprecated Alias – gleiche Sache wie MAX_VEREINE */
export const MAX_ZWEIGVEREINE = MAX_VEREINE
/** @deprecated Alias – gleiche Sache wie MAX_VEREINE */
export const MAX_CSC = MAX_VEREINE
export const MAX_MITGLIEDER = 18_000
/** Primäres Endziel (erreichbar mit Skilltree + Imperium). */
export const GOAL_PRIVAT = 1_000_000_000
/** Ultra-Endgame-Marke mit vollem 180er-Imperium. */
export const GOAL_PRIVAT_ULTRA = 100_000_000_000

export const START = {
  vereinKasse: 800,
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
  mitgliedsbeitragMonat: 32,
  tokenVorauszahlungProMitglied: 8,
  clickMitgliederMin: 1,
  clickMitgliederMax: 2,
  clickTokenBonus: 28,
  clickVertrauenGain: 3,
  clickStrukturGain: 1,
  vertrauenDecayPerMonth: 1.2,
  verdachtIdlePerMonth: 0.15,
  moldBaseChancePerMonth: 0.08,
  moldSavedVentMultiplier: 3.2,
  moldLossFractionMin: 0.35,
  moldLossFractionMax: 0.85,
  distributionCapacityBase: 40, // g/Monat
  trimCapacityBase: 80,
  unpaidMemberFraction: 0.05,
  crisisCheckEveryMs: 90_000,
  crisisChance: 0.28,
  prestigeMinPrivat: 50_000,
  prestigeMultiplierPerLevel: 0.08,
  consultantSiphonRate: 0.1,
  immobilienMultiplier: 2.2,
  softwareFeePerZweig: 180,
  /** Einnahme pro ausgegebenem Gramm (Mitglieder „kaufen“ Token-Ausgabe) */
  distributeEuroPerGram: 4.5,
  /** Schulden-Deckel; darunter greift Notbetrieb */
  kasseHardFloor: -20_000,
  kasseSoftDebt: -1,
  inkassoFeePerMember: 12,
  lawyerVerdachtReduction: 8,
  lawyerCostPerMonth: 2_500,
  defenseLawyerCost: 15_000,
  branchFoundCost: 12_000,
  branchStrukturCost: 8,
  strohmannCost: 3_500,
  strohmannSiphonRate: 0.04,
  /** Chance beim Scout auf Trait „Vorstandskandidat“ */
  vorstandKandidatChance: 0.055,
  /** Legacy / ungenutzt – Gründung läuft über branchFoundCost */
  cscUnlockPrivat: 250_000,
  cscBaseFoundCost: 120_000,
  cscFoundCostScale: 1.12,
  cscStrukturCost: 12,
  cscBaseMembers: 25,
  /** Netzwerk-Lizenz (Skill): Extra-Wachstum */
  networkPassiveBonus: 1,
  cscLoyalCost: 12_000,
  cscKiCost: 55_000,
  cscLoyalWageMonat: 1_800,
  cscKiWageMonat: 4_500,
  cscLoyalSiphon: 0.04,
  cscKiSiphon: 0.09,
  /** Neuer CSC startet klein */
  branchStartMembers: 6,
  cscLoyalTrustBonus: 0.8,
  cscKiVerdachtMonat: 0.35,
  cscPassiveMembersLoyal: 2,
  cscPassiveMembersKi: 3,
  cscPassiveMembersNone: 0,
  /** Passives HQ-ähnliches Wachstum am Starter-CSC (player) */
  cscPassiveMembersPlayer: 1,
  /** Malta Members Holding */
  maltaFeePerMemberMonat: 4.5,
  maltaTrustBonusMonat: 1.2,
  maltaSiphonBonus: 0.05,
  /** Mitglieder-Scout / NPCs – nach Freischaltung nur noch passiv */
  scoutUnlockCost: 8_500,
  scoutUnlockMinMitglieder: 28,
  scoutIntervalMs: 5 * 60 * 1000,
  /** Chance, dass ein Intervall wirklich jemanden findet */
  scoutPassiveChance: 0.48,
  scoutBatchMin: 1,
  scoutBatchMax: 1,
  npcMaxRoster: 40,
  npcWageBase: 280,
  /** Vertrauenstreffer, wenn man einen Scout-NPC ablehnt/wegschickt */
  scoutDismissTrustHit: 5,
  vorstandMinLinientreue: 40,
  vorstandMaxGeistigIdeal: 55,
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
  victoryBody: '1 Milliarde Privatvermögen. Das Firmengeflecht ist flächendeckend.',
} as const

export type TabId =
  | 'vorstand'
  | 'anbau'
  | 'ernte'
  | 'personal'
  | 'shady'
  | 'expansion'

export const TABS: { id: TabId; label: string; unlockAtMitglieder: number }[] = [
  { id: 'vorstand', label: 'Gesamtverein', unlockAtMitglieder: 0 },
  { id: 'anbau', label: 'Anbaustelle', unlockAtMitglieder: 22 },
  { id: 'ernte', label: 'Ernte & Ausgabe', unlockAtMitglieder: 40 },
  { id: 'personal', label: 'Personal', unlockAtMitglieder: 30 },
  { id: 'shady', label: 'Firmengeflecht', unlockAtMitglieder: 80 },
  { id: 'expansion', label: 'CSCs', unlockAtMitglieder: 55 },
]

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
    label: 'Video-Stammtisch (nur Automation)',
    description: 'Nicht mehr klickbar – läuft über Auto-Stammtisch im Skilltree.',
    cooldownMs: 99_000,
  },
  satzung: {
    id: 'satzung',
    label: 'Satzungs-Trickserei (nur Automation)',
    description: 'Nicht mehr klickbar – läuft über Notar-Bot im Skilltree.',
    cooldownMs: 99_000,
  },
} as const

/** Automations-Raten (pro Spielmonat), wenn Upgrades gekauft. */
export const AUTO_OFFICE = {
  stammtischTrustPerMonth: 2.5,
  satzungStrukturPerMonth: 1,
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
    id: 'm20',
    atMitglieder: 20,
    label: 'Anbaustelle freigeschaltet',
    reward: 'grow',
    buffLabel: '+3 % Grow-Tempo',
    growBonus: 0.03,
  },
  {
    id: 'm35',
    atMitglieder: 35,
    label: 'Ernte & Ausgabe freigeschaltet',
    reward: 'harvest',
    buffLabel: '+2 % Beiträge',
    incomeBonus: 0.02,
  },
  {
    id: 'm50',
    atMitglieder: 50,
    label: 'Personal & Schein-Verträge',
    reward: 'staff',
    buffLabel: '+2 % Beiträge',
    incomeBonus: 0.02,
  },
  {
    id: 'm80',
    atMitglieder: 80,
    label: 'Shady Skilltree & GmbH-Geflecht',
    reward: 'shady',
    buffLabel: '+1 % Siphon',
    siphonBonus: 0.01,
  },
  {
    id: 'm150',
    atMitglieder: 150,
    label: 'Expansion: CSCs',
    reward: 'expansion',
    buffLabel: '+3 % Beiträge',
    incomeBonus: 0.03,
  },
  {
    id: 'm500',
    atMitglieder: 500,
    label: 'Skalierung: 5+ Grow-Räume möglich',
    reward: 'scale',
    buffLabel: '+5 % Grow · +2 % Siphon',
    growBonus: 0.05,
    siphonBonus: 0.02,
  },
  {
    id: 'm2000',
    atMitglieder: 2_000,
    label: 'Bundesweite Präsenz',
    reward: 'federal',
    buffLabel: 'Verdacht-Idle ×1.25 · +4 % Siphon',
    verdachtMult: 1.25,
    siphonBonus: 0.04,
  },
]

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
    description: 'Zuverlässig, unspektakulär, Behörden-kompatibel.',
    unlockCost: 0,
    yieldPerCycle: 120,
    cycleMs: 28_000,
    rarity: 'common',
  },
  {
    id: 'goettinger',
    name: 'Göttinger Gold',
    description: 'Lokale Legende. Mitglieder fragen danach, Vertrauen steigt leicht.',
    unlockCost: 4_500,
    yieldPerCycle: 200,
    cycleMs: 32_000,
    rarity: 'common',
  },
  {
    id: 'terptrain',
    name: 'TerpTrain Haze',
    description: 'Purple-Haze-Genetik. Selten, teuer, Stammtisch-Hype.',
    unlockCost: 18_000,
    yieldPerCycle: 340,
    cycleMs: 40_000,
    rarity: 'rare',
  },
  {
    id: 'omega',
    name: 'Omega Kush',
    description: 'Mythische Trichome. Einmal freigeschaltet, nie wieder sparsam.',
    unlockCost: 75_000,
    yieldPerCycle: 520,
    cycleMs: 48_000,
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
}

export const GROW_ROOMS: GrowRoomDef[] = [
  { id: 'keller', name: 'Kellerzelt Göttingen', unlockMitglieder: 20, unlockCost: 1_200, tents: 2, baseRentMonat: 400 },
  { id: 'halle1', name: 'Halle Nord', unlockMitglieder: 80, unlockCost: 8_000, tents: 4, baseRentMonat: 1_800 },
  { id: 'halle2', name: 'Halle Süd', unlockMitglieder: 200, unlockCost: 22_000, tents: 6, baseRentMonat: 3_200 },
  { id: 'campus', name: 'Campus-Warehouse', unlockMitglieder: 600, unlockCost: 65_000, tents: 10, baseRentMonat: 7_500 },
  { id: 'bunker', name: 'Industrie-Bunker', unlockMitglieder: 2_000, unlockCost: 180_000, tents: 16, baseRentMonat: 14_000 },
]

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
    description: '+8 % Grow-Geschwindigkeit je Person.',
    baseCost: 800,
    costScale: 1.35,
    max: 12,
    wageMonat: 600,
  },
  {
    id: 'ernter',
    name: 'Ernter / Trimmer',
    description: '+12 % Trimm-Kapazität je Person.',
    baseCost: 1_000,
    costScale: 1.32,
    max: 10,
    wageMonat: 700,
  },
  {
    id: 'ausgabe',
    name: 'Ausgabehelfer',
    description: '+10 % Ausgabekapazität – Behörden-Verzögerung bleibt.',
    baseCost: 900,
    costScale: 1.3,
    max: 10,
    wageMonat: 550,
  },
  {
    id: 'inkasso',
    name: 'Inkasso-Büro',
    description: 'Presst Gebühren aus Austrittswilligen. +Privatvermögen.',
    baseCost: 5_000,
    costScale: 1.5,
    max: 5,
    wageMonat: 1_200,
  },
  {
    id: 'anwalt',
    name: 'Vereins-Anwalt',
    description: 'Senkt StA-Verdacht monatlich. Kündigt bei hohem Shady-Level.',
    baseCost: 12_000,
    costScale: 1.0,
    max: 1,
    wageMonat: 2_500,
  },
  {
    id: 'verteidiger',
    name: 'Strafverteidiger',
    description: 'Teuer, aber hält die Staatsanwaltschaft auf Distanz.',
    baseCost: 40_000,
    costScale: 1.0,
    max: 1,
    wageMonat: 8_000,
  },
]

export const LAWYER_QUIT_SHADY_LEVEL = 6

export type ShadyPath = 'a' | 'b' | 'c' | 'd' | 'e'

export interface ShadyUpgradeDef {
  id: string
  path: ShadyPath
  name: string
  description: string
  cost: number
  requires?: string[]
  shadyPoints: number
}

export const SHADY_UPGRADES: ShadyUpgradeDef[] = [
  // Path A – GmbH-Konstrukt
  {
    id: 'berater',
    path: 'a',
    name: 'Beratervertrag',
    description: '10 % Auto-Abfluss der Vereinskasse aufs Privatkonto – „Selbstkostenberatung“.',
    cost: 15_000,
    shadyPoints: 1,
  },
  {
    id: 'immobilien',
    path: 'a',
    name: 'Immobilien-Verwaltungs-GmbH',
    description: 'Vermietet eigene Hallen zum 5-fachen Marktpreis an den Verein.',
    cost: 45_000,
    requires: ['berater'],
    shadyPoints: 2,
  },
  {
    id: 'software',
    path: 'a',
    name: 'Software- & Token-Lizenz-GmbH',
    description: 'Monatliche IT-Gebühr pro Verein. Skaliert mit Expansion.',
    cost: 60_000,
    requires: ['berater'],
    shadyPoints: 2,
  },
  {
    id: 'fuhrpark',
    path: 'a',
    name: 'Fuhrpark-Leasing-GmbH',
    description: '+2 % Siphon. Jeder Grow-Raum „braucht“ Leasingfahrzeuge.',
    cost: 85_000,
    requires: ['immobilien'],
    shadyPoints: 2,
  },
  {
    id: 'darlehen',
    path: 'a',
    name: 'Darlehens-Karussell',
    description: 'Verein leiht GmbH, GmbH leiht zurück – mit Zinsen. +3 % Siphon.',
    cost: 120_000,
    requires: ['immobilien', 'software'],
    shadyPoints: 3,
  },
  {
    id: 'holdingdach',
    path: 'a',
    name: 'Dach-Holding DE',
    description: 'Bündelt GmbHs. +4 % Siphon, Basis für bundesweites Netzwerk.',
    cost: 350_000,
    requires: ['darlehen', 'fuhrpark'],
    shadyPoints: 3,
  },
  {
    id: 'csc_franchise',
    path: 'a',
    name: 'Bundesweites CSC-Netzwerk',
    description: '+3 % Siphon und +1 Mitgliederwachstum pro Verein. Kein neuer Verein-Typ – nur Skalierung.',
    cost: 500_000,
    requires: ['holdingdach'],
    shadyPoints: 4,
  },
  {
    id: 'konzernbilanz',
    path: 'a',
    name: 'Konzernbilanz-Optimierer',
    description: '+5 % Siphon über alle Vereine. Zahlen tanzen, Prüfer nicken.',
    cost: 2_500_000,
    requires: ['csc_franchise'],
    shadyPoints: 4,
  },

  // Path B – Mitglieder-Melkmaschine
  {
    id: 'autoverlaengerung',
    path: 'b',
    name: 'Auto-Verlängerung & Kündigungs-Labyrinth',
    description: '+15 % effektive Beiträge durch „vergessene“ Kündigungen.',
    cost: 12_000,
    shadyPoints: 1,
  },
  {
    id: 'mahnwesen',
    path: 'b',
    name: 'Aggressives Mahnwesen',
    description: 'Extra-Gebühren bei Zahlungsverzug. Inkasso wird schärfer.',
    cost: 28_000,
    requires: ['autoverlaengerung'],
    shadyPoints: 2,
  },
  {
    id: 'rhetorik',
    path: 'b',
    name: 'Stammtisch-Rhetorik-Training',
    description: 'Vertrauensverlust halbiert. Leere Versprechen wirken länger.',
    cost: 35_000,
    requires: ['autoverlaengerung'],
    shadyPoints: 2,
  },
  {
    id: 'auto_stammtisch',
    path: 'b',
    name: 'Auto-Stammtisch-Skript',
    description: 'Automatisiert die Video-Beschwichtigung: +Vertrauen jeden Monat, ohne Klicken.',
    cost: 55_000,
    requires: ['rhetorik'],
    shadyPoints: 2,
  },
  {
    id: 'auto_satzung',
    path: 'b',
    name: 'Notar-Bot & Satzungs-Makro',
    description: 'Automatisiert Satzungs-Trickserei: +Struktur-Punkte jeden Monat.',
    cost: 65_000,
    requires: ['autoverlaengerung'],
    shadyPoints: 2,
  },
  {
    id: 'auto_scout',
    path: 'b',
    name: 'Mitglieder-Scouting (Büro)',
    description:
      'Schaltet passives Scouting frei (~alle 5 Min, nicht immer ein Treffer). Alternativ günstiger unter Personal freischaltbar.',
    cost: 22_000,
    requires: ['autoverlaengerung'],
    shadyPoints: 1,
  },
  {
    id: 'tokenupsell',
    path: 'b',
    name: 'Token-Upsell-Maschine',
    description: 'Jeder Klick-Werbung bringt doppelte Token-Vorauszahlung.',
    cost: 90_000,
    requires: ['mahnwesen', 'rhetorik'],
    shadyPoints: 3,
  },
  {
    id: 'warteliste',
    path: 'b',
    name: 'Wartelisten-Premium',
    description: 'Mitglieder zahlen für „Priorität“. +10 % Beiträge, leichtes Vertrauen+.',
    cost: 150_000,
    requires: ['tokenupsell'],
    shadyPoints: 2,
  },
  {
    id: 'communityapp',
    path: 'b',
    name: 'Community-App mit In-App-Käufen',
    description: '+8 % Beiträge. Digitale Tokens, analoge Enttäuschung.',
    cost: 280_000,
    requires: ['warteliste'],
    shadyPoints: 3,
  },
  {
    id: 'loyalitytrap',
    path: 'b',
    name: 'Treuepunkte-Falle',
    description: 'Austritt kostet Punkte. −Vertrauensverlust, +Inkasso-Druck.',
    cost: 420_000,
    requires: ['communityapp', 'mahnwesen'],
    shadyPoints: 3,
  },

  // Path C – Verschleierung
  {
    id: 'kontovollmacht',
    path: 'c',
    name: 'Alleinige Kontovollmacht',
    description: 'Sperrt 2. Vorstand & Kassenprüfer aus. −Verdacht-Idle, +Kontrolle.',
    cost: 20_000,
    shadyPoints: 2,
  },
  {
    id: 'schimmel',
    path: 'c',
    name: 'Schimmel-Vertuschung',
    description: 'Versteckt Laborberichte. Mold-Verluste halbieren sichtbaren Vertrauensverlust.',
    cost: 40_000,
    requires: ['kontovollmacht'],
    shadyPoints: 2,
  },
  {
    id: 'strohmann_skill',
    path: 'c',
    name: 'Strohmann-Vorstand einsetzen',
    description: 'Freischaltung: lokale Vorstände tragen Haftungsrisiko. Expansion effizienter.',
    cost: 55_000,
    requires: ['kontovollmacht'],
    shadyPoints: 2,
  },
  {
    id: 'offshore',
    path: 'c',
    name: 'Offshore-Holding',
    description: 'Privatvermögen wächst 5 %/Monat „steueroptimiert“. Prestige vorbereiten.',
    cost: 200_000,
    requires: ['schimmel', 'strohmann_skill'],
    shadyPoints: 4,
  },
  {
    id: 'aktenkeller',
    path: 'c',
    name: 'Aktenkeller-Protokoll',
    description: 'Krisen-Timeouts halbieren Verdachtszuwachs.',
    cost: 160_000,
    requires: ['schimmel'],
    shadyPoints: 2,
  },
  {
    id: 'pr_schild',
    path: 'c',
    name: 'PR-Schild & Gutachten-Abo',
    description: '−0.4 Verdacht/Monat dauerhaft. Teure Legitimität.',
    cost: 320_000,
    requires: ['aktenkeller', 'offshore'],
    shadyPoints: 3,
  },
  {
    id: 'schattenbuch',
    path: 'c',
    name: 'Schattenbuchhaltung 2.0',
    description: '+3 % Siphon, prüfungssicher formatiert.',
    cost: 750_000,
    requires: ['pr_schild'],
    shadyPoints: 4,
  },
  {
    id: 'blackbox',
    path: 'c',
    name: 'Blackbox-Buchhaltung',
    description:
      'Aktivierbar: +8 % Siphon für 2 Monate, aber Krisen-Timer deutlich kürzer. Riskant, lukrativ.',
    cost: 420_000,
    requires: ['schattenbuch'],
    shadyPoints: 4,
  },

  // Path D – Malta Members Holding
  {
    id: 'malta_shell',
    path: 'd',
    name: 'Malta Members Holding (Shell)',
    description: 'Briefkastenfirma in Malta. Schaltet Holding-Gebühren & Zufriedenheits-Layer frei.',
    cost: 220_000,
    shadyPoints: 3,
  },
  {
    id: 'malta_fees',
    path: 'd',
    name: 'EU-Mitglieder-Servicegebühr',
    description: 'Pro Mitglied monatlich Holding-Gebühr → Privatvermögen. Vertrauen steigt leicht.',
    cost: 380_000,
    requires: ['malta_shell'],
    shadyPoints: 3,
  },
  {
    id: 'malta_passport',
    path: 'd',
    name: '„Digital Membership Passport“',
    description: '+Vertrauen/Monat. Mitglieder fühlen sich europäisch betreut.',
    cost: 450_000,
    requires: ['malta_shell'],
    shadyPoints: 2,
  },
  {
    id: 'malta_siphon',
    path: 'd',
    name: 'Cross-Border Cost Sharing',
    description: '+5 % globaler Siphon über Malta-Routing.',
    cost: 900_000,
    requires: ['malta_fees', 'malta_passport'],
    shadyPoints: 4,
  },
  {
    id: 'malta_vault',
    path: 'd',
    name: 'Valletta Vault',
    description: 'Privatvermögen +3 %/Monat zusätzlich zur Offshore-Holding.',
    cost: 1_800_000,
    requires: ['malta_siphon'],
    shadyPoints: 4,
  },
  {
    id: 'malta_loyalty',
    path: 'd',
    name: 'Mediterranean Loyalty Desk',
    description: 'Starke Vertrauensregeneration. Beschwerden landen in der Warteschlange auf Maltesisch.',
    cost: 1_200_000,
    requires: ['malta_passport', 'malta_fees'],
    shadyPoints: 3,
  },
  {
    id: 'malta_empire',
    path: 'd',
    name: 'Pan-EU Members Hub',
    description: 'Jeder CSC zahlt Malta-Lizenz. Skaliert hart mit CSC-Anzahl.',
    cost: 5_000_000,
    requires: ['malta_vault', 'malta_loyalty'],
    shadyPoints: 5,
  },

  // Path E – Leadership: Loyal vs KI
  {
    id: 'lead_playbook',
    path: 'e',
    name: 'Vorstands-Playbook',
    description:
      'Schulungsmaterial. Filial-Vorstände werden beim 2. Verein freigeschaltet; dieses Upgrade verbilligt Einsetzung (−25 %).',
    cost: 35_000,
    shadyPoints: 1,
  },
  {
    id: 'lead_loyal_train',
    path: 'e',
    name: 'Linientreue-Schulung',
    description: 'Loyal-Vorstände günstiger (−20 %) und +Vertrauen vor Ort.',
    cost: 140_000,
    requires: ['lead_playbook'],
    shadyPoints: 2,
  },
  {
    id: 'lead_loyal_network',
    path: 'e',
    name: 'Linientreue-Netzwerk',
    description: 'Loyal-Manager: +2 % Siphon, Mitgliederwachstum +1.',
    cost: 320_000,
    requires: ['lead_loyal_train'],
    shadyPoints: 3,
  },
  {
    id: 'lead_ki_core',
    path: 'e',
    name: 'KI-Agent Core („Vorstands-LLM“)',
    description: 'Schaltet KI-Manager frei. Teurer, aber CSC sofort vollautomatisch leitbar.',
    cost: 400_000,
    requires: ['lead_playbook'],
    shadyPoints: 3,
  },
  {
    id: 'lead_ki_ops',
    path: 'e',
    name: 'KI-Ops Autopilot',
    description: 'KI-Manager: +Siphon, mehr Mitglieder/Monat, leichter Verdacht+.',
    cost: 650_000,
    requires: ['lead_ki_core'],
    shadyPoints: 3,
  },
  {
    id: 'lead_ki_swarm',
    path: 'e',
    name: 'KI-Agenten-Schwarm',
    description: 'KI-Kosten −25 %, alle KI-CSCs +Mitglieder-Tick.',
    cost: 2_200_000,
    requires: ['lead_ki_ops'],
    shadyPoints: 4,
  },
  {
    id: 'lead_hybrid',
    path: 'e',
    name: 'Hybrid-Governance',
    description: 'Loyal + KI kombiniert: global +4 % Siphon wenn beide Typen im Imperium.',
    cost: 3_500_000,
    requires: ['lead_loyal_network', 'lead_ki_ops'],
    shadyPoints: 5,
  },
]

export const SHADY_PATH_LABELS: Record<ShadyPath, { title: string; color: string }> = {
  a: { title: 'Pfad A · GmbH-Konstrukt', color: '#10b981' },
  b: { title: 'Pfad B · Mitglieder-Melkmaschine', color: '#f59e0b' },
  c: { title: 'Pfad C · Verschleierung & Konten', color: '#a855f7' },
  d: { title: 'Pfad D · Malta Members Holding', color: '#38bdf8' },
  e: { title: 'Pfad E · Leadership (Loyal / KI)', color: '#f472b6' },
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

export type CrisisId = 'stammtisch' | 'presse' | 'durchsuchung' | 'labor' | 'austritt'

export interface CrisisDef {
  id: CrisisId
  title: string
  body: string
  countdownSec: number
  choices: {
    id: string
    label: string
    effect: 'trust+' | 'trust-' | 'verdacht-' | 'verdacht+' | 'kasse-' | 'privat-' | 'ignore'
    value: number
  }[]
}

export const CRISES: CrisisDef[] = [
  {
    id: 'stammtisch',
    title: 'Video-Stammtisch eskaliert',
    body: 'Mitglieder fordern Live-Zahlen zur Ernte. Chat explodiert. Mikro an oder stumm?',
    countdownSec: 28,
    choices: [
      { id: 'versprechen', label: 'Neue Versprechen streuen', effect: 'trust+', value: 8 },
      { id: 'abschalten', label: 'Stream „technisch“ beenden', effect: 'trust-', value: 12 },
      { id: 'zahlen', label: 'Schein-Excel teilen (−Kasse)', effect: 'kasse-', value: 2_000 },
    ],
  },
  {
    id: 'presse',
    title: 'Presse-Anfrage',
    body: 'Ein Lokalblatt fragt nach GmbH-Verbindungen und Hallenmieten. Deadline: heute Abend.',
    countdownSec: 35,
    choices: [
      { id: 'pr', label: 'PR-Floskeln senden (−Verdacht leicht)', effect: 'verdacht-', value: 4 },
      { id: 'ignorieren', label: 'Ignorieren', effect: 'verdacht+', value: 10 },
      { id: 'anzeige', label: 'Gegenanzeige schalten (−Privat)', effect: 'privat-', value: 5_000 },
    ],
  },
  {
    id: 'durchsuchung',
    title: 'Durchsuchung durch Staatsanwaltschaft',
    body: 'Es klopft. Aktenordner, USB-Sticks, das „Berater“-Konto. Reaktionsfenster eng.',
    countdownSec: 22,
    choices: [
      { id: 'anwalt', label: 'Anwalt vorschicken (−Kasse)', effect: 'kasse-', value: 15_000 },
      { id: 'kooperieren', label: 'Kooperieren (Vertrauen−)', effect: 'trust-', value: 20 },
      { id: 'schreddern', label: '„Aufräumen“ (−Privat, Verdacht+)', effect: 'privat-', value: 25_000 },
    ],
  },
  {
    id: 'labor',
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
    title: 'Massenaustritts-Drohung',
    body: 'Eine WhatsApp-Gruppe organisiert den Exitus. Inkasso wartet schon.',
    countdownSec: 26,
    choices: [
      { id: 'rabatt', label: '„Treuebonus“ (−Kasse)', effect: 'kasse-', value: 4_000 },
      { id: 'inkasso', label: 'Inkasso losschicken', effect: 'trust-', value: 10 },
      { id: 'stammtisch2', label: 'Notfall-Stammtisch', effect: 'trust+', value: 6 },
    ],
  },
]

export const LOG_TEMPLATES = {
  clickWerbung: (n: number, token: number, club?: string) =>
    club
      ? `Akquise: +${n} für ${club}. Token +${token.toFixed(0)} € in die Gesamtvereins-Kasse.`
      : `+${n} Mitglieder angeworben. Token +${token.toFixed(0)} € in die Vereinskasse.`,
  clickStammtisch: (v: number) => `Video-Stammtisch: Vertrauen +${v.toFixed(0)} %. Mikrofon aus, Applaus an.`,
  clickSatzung: (p: number) => `Satzungsparagraph umformuliert: +${p} Struktur-Punkt(e).`,
  monthIncome: (fee: number, members: number) =>
    `Monatsbeiträge: ${members} × ${RATES.mitgliedsbeitragMonat} € → +${fee.toFixed(0)} € Vereinskasse.`,
  siphon: (amount: number, via: string) =>
    `Abschöpfung via ${via}: +${amount.toFixed(0)} € Privatvermögen (Vereinskasse −).`,
  mold: (lost: number) => `Schimmel! ${lost.toFixed(0)} g Charge unbrauchbar. Lüftung war „optimiert“.`,
  harvest: (g: number, room: string) => `Ernte in ${room}: +${g.toFixed(0)} g Vorrat.`,
  distribute: (g: number) => `Ausgabe: ${g.toFixed(0)} g an Mitglieder (Kapazität bewusst eng).`,
  unlockRoom: (name: string) => `Grow-Raum freigeschaltet: ${name}.`,
  unlockStrain: (name: string) => `Sorte freigeschaltet: ${name}.`,
  hire: (name: string) => `Eingestellt: ${name}. Lohn läuft über die Vereinskasse.`,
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
  scoutDismiss: (name: string, trust: number) =>
    `${name} abgelehnt und weggeschickt. Vertrauen −${trust} %.`,
  assignNpc: (name: string, role: string) => `${name} positioniert als ${role}.`,
  maltaFee: (amount: number) => `Malta Members Holding: +${amount.toFixed(0)} € Servicegebühren → Privat.`,
  victory: () => `Ziel erreicht: 1 Mrd. Privatvermögen. Das Geflecht spannt über das Land.`,
  lawyerQuit: () =>
    'Vereins-Anwalt legt Mandat nieder: „Das überschreitet meine Compliance-Grenze.“',
  crisis: (title: string) => `Krise: ${title}`,
  crisisResolved: (title: string, choice: string) => `Krise entschärft (${title}): ${choice}`,
  crisisTimeout: (title: string) => `Keine Reaktion auf „${title}“ – Verdacht steigt.`,
  prestige: (level: number, kept: number) =>
    `Abgesetzt. Finanzhai-Level ${level}. Offshore gesichert: ${kept.toFixed(0)} €.`,
  offline: (hours: number) => `Offline-Fortschritt: ${hours.toFixed(1)} Stunden nachgezogen.`,
  inkasso: (amount: number) => `Inkasso: +${amount.toFixed(0)} € Privatvermögen aus „Bearbeitungsgebühren“.`,
} as const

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
