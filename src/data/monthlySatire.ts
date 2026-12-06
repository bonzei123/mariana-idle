/** Eine Zeile Satire für den Monatsreport. */

const LINES = [
  'Excel sagt Grün, Bauch sagt Inkasso.',
  'Tokens sind kein Geld – die Kasse hat das anders verstanden.',
  'Protokoll folgt. Irgendwann. Bestimmt.',
  'Der Anwalt ist „in Freigabe“, das Budget nicht.',
  'Mitglieder glücklich, GmbH glücklicher.',
  'Q3 kommt. Welches Q3? Genau.',
  'Transparenz nach dem Stammtisch. Versprochen.',
  'Siphon leise, Applaus laut.',
  'Northdata kennt uns besser als die Satzung.',
  'App beerdigt, Folien leben ewig.',
  'Offline war produktiv. Offline lügt nie.',
  'StA schaut zu, Privat schaut weg.',
] as const

export function rollMonthlySatire(rng = Math.random): string {
  return LINES[Math.floor(rng() * LINES.length)] ?? LINES[0]
}
