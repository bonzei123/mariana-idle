/**
 * Klare Effekt-Zeilen für den Skilltree (getrennt vom Flavor in description).
 * Quelle: tatsächliche Balance in gameStore / gameConfig.
 */
export const SKILL_EFFECTS: Record<string, string> = {
  // Pfad A · GmbH
  berater: 'Schaltet monatlichen Netz-Siphon frei (Basis +4,5 % der Kasse über Reserve → Privat).',
  spesen_heft: '+1,5 % Netz-Siphon (Vereinskasse → Privat).',
  steuerpool: 'Im Notbetrieb (Kasse rot): Ausgaben zusätzlich −10 % (mit Basis-Drossel).',
  pruef_vermeid: 'Schein-Audit kostet 40 % weniger Vereinskasse.',
  immobilien:
    'Hallenmiete ×1,6 an den Verein; die Differenz (~37,5 % der Miete) geht an dich (Privat, skaliert mit CSC-Netz).',
  software:
    'Monatliche Lizenzgebühr pro Filial-CSC (außer HQ); ~75 % davon → Privat (skaliert mit CSC-Netz).',
  fuhrpark: '+2 % Netz-Siphon.',
  darlehen: '+3 % Netz-Siphon.',
  holdingdach: '+4 % Netz-Siphon.',
  csc_franchise: '+3 % Netz-Siphon und +1 passives Mitgliedswachstum pro operativem CSC / Monat.',
  konzernbilanz: '+5 % Netz-Siphon (härtester GmbH-Boost).',

  // Pfad B · Büro
  manual_scout: 'Schaltet manuellen Scout frei (Personal-Tab, langer CD): NPCs + Vorstandskandidaten.',
  autoverlaengerung: '+8 % Mitgliedsbeiträge.',
  click_desk: 'Manuelle Akquise-Cooldown −25 %.',
  mv_light: '+0,6 Vertrauen pro Monat.',
  sepa_zwang: '+5 % Beiträge; leichter zusätzlicher Verdacht-Idle.',
  auto_scout: 'Passives Auto-Scouting im Hintergrund (Intervall mit Skills/Empire).',
  mahnwesen: 'Inkasso-Ertrag ×1,5 → mehr Privat.',
  rhetorik: 'Vertrauensverlust aus Krisen/Events ~halbiert.',
  scout_tempo: 'Passiv-Scout-Intervall −35 % (häufigere Treffer).',
  auto_satzung: '+Struktur-Punkte/Monat zusätzlich (Notar-Bot).',
  auto_stammtisch: 'Automatisch +Vertrauen/Monat ohne Klick.',
  scout_radar: 'Mehr NPCs und höhere Vorstandskandidaten-Chance beim Scout.',
  tokenupsell: 'Akquise-Token (Kasse) verdoppelt.',
  warteliste: '+5 % Beiträge und +0,4 Vertrauen/Monat.',
  communityapp: '+4 % Beiträge.',
  knospendoc:
    'Verein zahlt ~1,85 €/zahl. Mitgl./Mon.; ~72 % → Privat (volle Marge erst mit mehreren CSCs).',
  europa_standard:
    '~0,55 €/zahl. Mitgl./Mon. → Privat (~70 %) und +3 % Beiträge.',
  cannabis_adac:
    '~0,95 €/zahl. Mitgl./Mon. → Privat (~72 %), +0,4 Vertrauen/Monat.',
  loyalitytrap: 'Inkasso ×1,25 und weniger Vertrauensverlust durch Inkasso.',

  // Pfad C · Deckung
  kontovollmacht: 'Verdacht-Idle −30 %; schaltet Strohmann-Kauf mit frei (wie Strohmann-Netz).',
  satzung_schild: 'Verdacht-Idle −15 %.',
  geruchsfolie: 'Schimmel-/Mold-Vertrauenshit −35 %.',
  schimmel: 'Mold-Vertrauensverlust ~halbiert.',
  strohmann_skill:
    'Strohmann pro CSC kaufbar; voller Strohmann-Siphon (+2 % Siphon je Strohmann).',
  aktenkeller: 'Krisen-Timeouts kürzer / milder.',
  offshore: 'Privatvermögen +0,8 %/Monat (stark gedämpft über Softcap ~2 Mio.).',
  schwarz_netz: 'Straßenverkauf: mehr Privat-Erlös, weniger StA-Hit.',
  pr_hotline: 'PR-Aktionen stärker/günstiger; passives PR-Barometer.',
  pr_schild: '−0,4 Verdacht/Monat und starkes passives PR-Barometer.',
  schattenbuch: '+3 % Netz-Siphon.',
  blackbox: 'Aktivierbar: +Siphon-Bonus und kürzere Krisen für begrenzte Monate.',

  // Pfad D · Malta
  malta_shell: 'Schaltet den Malta-Pfad frei (Voraussetzung für Fees/Siphon/Vault).',
  malta_fees: 'Holding-Gebühr pro zahl. Mitglied → ~75 % Privat (skaliert mit CSC-Netz).',
  malta_passport: '+Vertrauen/Monat (halber Malta-Bonus).',
  malta_siphon: '+3 % Netz-Siphon.',
  malta_loyalty: '+Vertrauen/Monat (voller Malta-Bonus).',
  malta_vault: 'Privat +0,5 %/Monat zusätzlich (ebenfalls Softcap).',
  malta_empire: 'Malta-Gebühr steigt mit CSC-Anzahl (+1,5 % pro CSC).',

  // Pfad E · Leitung
  lead_playbook: 'Vorstand einsetzen −25 % Kosten; leichter Siphon-Feinschliff.',
  schichtplan: '+passives Mitgliederwachstum durch „Ehrenamt“.',
  lead_roster: '+2 Personal-Slots pro CSC.',
  lead_loyal_train: 'Loyal-Vorstand −20 % Kosten; +25 % Vertrauensbonus durch Vorstände.',
  lead_ki_core: 'Schaltet KI-Leitung für CSCs frei (Gründung/Fallback).',
  lead_loyal_network: 'Je Loyal-Vorstand +2 % Siphon und mehr passives Wachstum.',
  lead_ki_ops: 'KI-CSCs: mehr Siphon (+3 %), etwas weniger Verdacht-Tick, mehr Wachstum.',
  lead_ki_swarm: 'KI-Monatslohn −25 %; mehr Mitglieder-Tick bei KI-Leitung.',
  lead_hybrid: '+2 % Siphon, wenn du Loyal- und KI-CSCs gleichzeitig hast.',

  // Pfad F · Grow/Ausgabe
  grow_led: '+12 % Grow-Tempo.',
  grow_nutes: '+18 % Ertrag pro Zyklus.',
  cure_rack: '+55 % Abpacken-Durchsatz (Auto + manuell).',
  ausgabe_desk: '+55 % Ausgabe-Menge (Auto + manuell).',
  schere_waage: '+28 % Abpacken und +15 % Ausgabe.',
  entfeuchter: 'Schimmelrisiko −25 %.',
  hall_rebate: 'Grow-Raum freischalten −25 % Kosten.',
  ausgabe_247: '+35 % Ausgabe-Menge.',
  quality_lab: '+0,8 €/g bei Ausgabe; Qualität steigt; +18 % Abpacken.',
  kasse_lock: 'Siphon-Reserve +8.000 € (Kasse bleibt länger „sicher“).',
  grow_co2: '+10 % Ertrag je freigeschalteter Halle (ab Nord).',
  retail_flow: '+40 % Ausgabe; Lager-Verderb −45 %.',
  prod_holding: 'Hallenmiete −20 % und +8 % Grow-Tempo.',

  // Pfad G · Cluster
  cluster_1: 'Erste Cluster-Zelle: +15–20 % Hallen-Ertrag (Zellen-Skalierung startet).',
  nachbar_petzen: 'Hallenmiete −12 %; leichter Extra-Verdacht-Idle.',
  parkplatz: 'Hallen-Unlock −10 % und Hallenmiete −5 %.',
  brandschutz_luecke: '+15 % Hallen-Ertrag; Schimmelrisiko +25 %.',
  gemeinschaftskueche: '+0,6 Vertrauen/Monat.',
  cluster_3: 'Bis 3 Zellen/Halle (Ertrag ×~3, Miete steigt unterproportional).',
  lueftung_shared: '−40 % Schimmel-Chance bei gesparter Lüftung.',
  baurecht_grau: 'Grow-Raum-Unlock −30 %.',
  zellenplan_chaos: '+2 % Netz-Siphon.',
  cluster_5: 'Bis 5 Zellen/Halle (max. Cluster-Ertrag).',
  mariana_cluster_ops: 'Cluster-Miete −15 %, mehr Zellen-Effizienz, +0,4 Vertrauen/Monat.',

  // Pfad H · Akquise
  aq_whatsapp: 'Akquise-Cooldown −10 %.',
  aq_beitritt: 'Akquise-Token +35 %.',
  flyer_plaetze: 'Akquise-Cooldown −8 %.',
  aq_schnell: 'Akquise-Cooldown −15 %.',
  aq_token2: 'Akquise-Token +40 %.',
  aq_fuenfer: '+12 % Chance auf kritische Mehrfach-Akquise (bis 5er).',
  aq_cd3: 'Akquise-Cooldown −18 %.',
  aq_fuenfer2: '+18 % Chance auf kritische Mehrfach-Akquise.',
  aq_illegal: 'Auto-Akquise ~alle 18 Min (voller Hit inkl. Token/5er, +Verdacht).',
  aq_spam: 'Auto-Akquise-Intervall −35 %; mehr StA-Hit pro Lauf.',
  aq_mariana_funnel: 'Kürzerer CD, mehr Token, höhere 5er-Chance, schnellere Auto-Akquise.',
  aq_imperium_welle:
    'Schaltet Empire-Wellen frei: mehrere CSCs gleichzeitig, große Mitglieder-Hits (skaliert mit Club-Anzahl).',
}

export function skillEffectOf(id: string): string | undefined {
  return SKILL_EFFECTS[id]
}
