/** Freischaltbare Aktenordner-Lore (Flavor-IDs / Achievements / Meilensteine). */

export interface LoreCard {
  id: string
  title: string
  body: string
  unlockRef: string
  unlockKind: 'flavor' | 'achievement' | 'milestone'
}

export const LORE_CARDS: LoreCard[] = [
  {
    id: 'lore_app_friedhof',
    title: 'Akte: Mitglieder-App',
    body: 'Release 1.0 beerdigt als Lernschritt. Budget spirituell gebunden, Screenshots bleiben heil.',
    unlockRef: 'app_friedhof',
    unlockKind: 'flavor',
  },
  {
    id: 'lore_fuehrer',
    title: 'Akte: Führerprinzip light™',
    body: '„Ich höre euch alle.“ Dann entscheidet einer. Demokratie war Warmup.',
    unlockRef: 'fuehrerprinzip_light',
    unlockKind: 'flavor',
  },
  {
    id: 'lore_anwalt_mute',
    title: 'Akte: Anwalt stumm',
    body: 'Mikro aus, Mandat wackelt. Der Channel applaudiert trotzdem.',
    unlockRef: 'anwalt_mute',
    unlockKind: 'flavor',
  },
  {
    id: 'lore_token',
    title: 'Akte: Token-Predigt',
    body: 'Tokens sind kein Geld. Wirklich nicht. Außer im Excel und im Bauchgefühl.',
    unlockRef: 'token_sermon',
    unlockKind: 'flavor',
  },
  {
    id: 'lore_zehnseiter',
    title: 'Akte: Zehnseiter',
    body: 'Vision, Mission, Roadmap – alles in einer Folie, die niemand liest.',
    unlockRef: 'zehnseiter',
    unlockKind: 'flavor',
  },
  {
    id: 'lore_braune_folie',
    title: 'Akte: Braune Folie',
    body: 'Rhetorik recycled, Caps grün. Der Stammtisch nickt im Gleichschritt.',
    unlockRef: 'braune_folie',
    unlockKind: 'flavor',
  },
  {
    id: 'lore_victory',
    title: 'Akte: 1 Mrd.',
    body: 'Privatvermögen im Milliardenbereich. Der Verein „ermöglicht“, die GmbH atmet.',
    unlockRef: 'privat_goal',
    unlockKind: 'achievement',
  },
  {
    id: 'lore_privat_1m',
    title: 'Akte: Erste Million',
    body: 'Offshore-Seedling. Noch klein, schon peinlich stolz.',
    unlockRef: 'privat_1m',
    unlockKind: 'achievement',
  },
  {
    id: 'lore_m1000',
    title: 'Akte: Passiv-Scout-Ära',
    body: 'Ab 1000 Mitgliedern tickt das Radar von allein. Klemmbretter optional.',
    unlockRef: 'm1000',
    unlockKind: 'milestone',
  },
  {
    id: 'lore_shady',
    title: 'Akte: Skilltree',
    body: 'Das Firmengeflecht hat einen Tab bekommen. Ethik folgt nach dem nächsten Stammtisch.',
    unlockRef: 'm120',
    unlockKind: 'milestone',
  },
]

export function loreIdsForRefs(
  kind: LoreCard['unlockKind'],
  refs: string[],
): string[] {
  const set = new Set(refs)
  return LORE_CARDS.filter((c) => c.unlockKind === kind && set.has(c.unlockRef)).map(
    (c) => c.id,
  )
}
