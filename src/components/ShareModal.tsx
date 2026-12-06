import { useMemo, useState } from 'react'
import {
  MONTH_MS,
  UI_COPY,
  formatEuro,
  formatGrams,
} from '../data/gameConfig'
import { ACHIEVEMENTS } from '../data/achievements'
import { useGameStore } from '../store/gameStore'

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(totalSec / 86_400)
  const h = Math.floor((totalSec % 86_400) / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  if (d > 0) return `${d}d ${h}h ${m}m`
  if (h > 0) return `${h}h ${m}m`
  return `${m}m`
}

function drawPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 0.22,
) {
  ctx.fillStyle = `rgba(16, 185, 129, ${alpha})`
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)'
  ctx.lineWidth = 2
  ctx.strokeRect(x, y, w, h)
}

function makeShareImage(stats: {
  realTime: string
  ingameTime: string
  ingameMonths: string
  cscCount: number
  members: number
  shadyLevel: number
  shadySkills: number
  kasse: string
  privat: string
  vorrat: string
  peakVerdacht: number
  appsBuried: number
  unlockedAchievements: number
  achievementsTotal: number
  unlockedAchievementNames: string[]
}): string {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 1500
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
  bg.addColorStop(0, '#06110d')
  bg.addColorStop(1, '#0b1f16')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.fillStyle = 'rgba(245, 158, 11, 0.12)'
  ctx.beginPath()
  ctx.arc(980, 220, 260, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#d1fae5'
  ctx.font = '700 56px sans-serif'
  ctx.fillText('Mariana CSC Tycoon', 64, 100)
  ctx.fillStyle = '#6ee7b7'
  ctx.font = '500 28px sans-serif'
  ctx.fillText('Share-Report · Firmengeflecht', 64, 145)

  drawPanel(ctx, 64, 184, 1072, 170, 0.18)
  ctx.fillStyle = '#fcd34d'
  ctx.font = '700 26px sans-serif'
  ctx.fillText('Spielzeit', 84, 228)
  ctx.fillStyle = '#d1fae5'
  ctx.font = '500 24px sans-serif'
  ctx.fillText(`Echtzeit: ${stats.realTime}`, 84, 270)
  ctx.fillText(`Ingame: ${stats.ingameTime} (${stats.ingameMonths} Monate)`, 84, 308)

  drawPanel(ctx, 64, 380, 528, 290)
  ctx.fillStyle = '#fcd34d'
  ctx.font = '700 24px sans-serif'
  ctx.fillText('Imperium', 84, 422)
  ctx.fillStyle = '#d1fae5'
  ctx.font = '500 22px sans-serif'
  ctx.fillText(`CSCs: ${stats.cscCount}`, 84, 464)
  ctx.fillText(`Mitglieder: ${stats.members.toLocaleString('de-DE')}`, 84, 500)
  ctx.fillText(`Shady-Level: ${stats.shadyLevel}`, 84, 536)
  ctx.fillText(`Skills aktiv: ${stats.shadySkills}`, 84, 572)
  ctx.fillText(`Vorrat: ${stats.vorrat}`, 84, 608)

  drawPanel(ctx, 608, 380, 528, 290)
  ctx.fillStyle = '#fcd34d'
  ctx.font = '700 24px sans-serif'
  ctx.fillText('Finanzen & Satire', 628, 422)
  ctx.fillStyle = '#d1fae5'
  ctx.font = '500 22px sans-serif'
  ctx.fillText(`Vereinskasse: ${stats.kasse}`, 628, 464)
  ctx.fillText(`Privatvermögen: ${stats.privat}`, 628, 500)
  ctx.fillText(`StA-Peak: ${stats.peakVerdacht.toFixed(0)}%`, 628, 536)
  ctx.fillText(`Apps beerdigt: ${stats.appsBuried}`, 628, 572)
  ctx.fillStyle = '#86efac'
  ctx.fillText(`Pokale: ${stats.unlockedAchievements}/${stats.achievementsTotal}`, 628, 608)

  drawPanel(ctx, 64, 706, 1072, 700, 0.14)
  ctx.fillStyle = '#fcd34d'
  ctx.font = '700 24px sans-serif'
  ctx.fillText('Freigeschaltete Achievements', 84, 748)
  ctx.fillStyle = '#d1fae5'
  ctx.font = '500 20px sans-serif'

  const names =
    stats.unlockedAchievementNames.length > 0
      ? stats.unlockedAchievementNames
      : ['Noch keine freigeschaltet.']
  names.slice(0, 18).forEach((name, i) => {
    const row = Math.floor(i / 2)
    const col = i % 2
    const x = 84 + col * 520
    const y = 790 + row * 58
    ctx.fillText(`• ${name}`, x, y)
  })

  ctx.fillStyle = '#6ee7b7'
  ctx.font = '500 18px sans-serif'
  ctx.fillText(`"${UI_COPY.subtitle}"`, 64, 1450)

  return canvas.toDataURL('image/png')
}

export function ShareModal() {
  const shareOpen = useGameStore((s) => s.shareOpen)
  const closeShare = useGameStore((s) => s.closeShare)
  const startedAtReal = useGameStore((s) => s.startedAtReal)
  const totalSimulatedMs = useGameStore((s) => s.totalSimulatedMs)
  const cscs = useGameStore((s) => s.cscs)
  const mitglieder = useGameStore((s) => s.mitglieder)
  const shadyLevel = useGameStore((s) => s.shadyLevel)
  const shadyOwned = useGameStore((s) => s.shadyOwned)
  const vereinKasse = useGameStore((s) => s.vereinKasse)
  const privatVermoegen = useGameStore((s) => s.privatVermoegen)
  const cannabisVorrat = useGameStore((s) => s.cannabisVorrat)
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements)
  const peakVerdacht = useGameStore((s) => s.peakVerdacht)
  const appsBuried = useGameStore((s) => s.appsBuried)

  const [imageUrl, setImageUrl] = useState('')

  const unlocked = useMemo(
    () =>
      ACHIEVEMENTS.filter((a) => (unlockedAchievements ?? []).includes(a.id)),
    [unlockedAchievements],
  )

  if (!shareOpen) return null

  const realElapsedMs = Math.max(0, Date.now() - startedAtReal)
  const stats = {
    realTime: formatDuration(realElapsedMs),
    ingameTime: formatDuration(totalSimulatedMs),
    ingameMonths: (totalSimulatedMs / MONTH_MS).toFixed(1),
    cscCount: cscs.length,
    members: mitglieder,
    shadyLevel,
    shadySkills: shadyOwned.length,
    kasse: formatEuro(vereinKasse),
    privat: formatEuro(privatVermoegen),
    vorrat: formatGrams(cannabisVorrat),
    peakVerdacht,
    appsBuried,
    unlockedAchievements: unlocked.length,
    achievementsTotal: ACHIEVEMENTS.length,
    unlockedAchievementNames: unlocked.map((a) => a.title),
  }

  const generate = () => {
    const png = makeShareImage(stats)
    setImageUrl(png)
  }

  const download = () => {
    if (!imageUrl) return
    const a = document.createElement('a')
    a.href = imageUrl
    a.download = `mariana-share-${Date.now()}.png`
    a.click()
  }

  return (
    <div className="fixed inset-0 z-[120] bg-black/75 p-3 backdrop-blur-sm md:p-8">
      <div className="mx-auto flex h-full w-full max-w-5xl flex-col rounded-xl border border-emerald-800/70 bg-[#06120d]">
        <div className="flex items-center justify-between border-b border-emerald-900/60 px-4 py-3">
          <div>
            <h2 className="font-display text-lg font-bold text-emerald-100">Share-Seite</h2>
            <p className="text-xs text-emerald-300/70">
              Erzeugt ein PNG im Spielstil mit Eckdaten, Fortschritt und Achievements.
            </p>
          </div>
          <button type="button" className="btn btn-ghost text-xs" onClick={() => closeShare()}>
            Schließen
          </button>
        </div>

        <div className="grid flex-1 gap-3 overflow-y-auto p-4 md:grid-cols-2">
          <div className="space-y-3">
            <div className="rounded-lg border border-emerald-900/50 bg-[#0a1210] p-3 text-xs text-emerald-200/80">
              <div>Echtzeit: {stats.realTime}</div>
              <div>Ingame: {stats.ingameTime} ({stats.ingameMonths} Monate)</div>
              <div>CSCs: {stats.cscCount}</div>
              <div>Mitglieder: {stats.members.toLocaleString('de-DE')}</div>
              <div>Shady-Level: {stats.shadyLevel}</div>
              <div>Skilltree aktiv: {stats.shadySkills}</div>
              <div>Kasse: {stats.kasse}</div>
              <div>Privat: {stats.privat}</div>
              <div>Vorrat: {stats.vorrat}</div>
              <div>StA-Peak: {stats.peakVerdacht.toFixed(0)}%</div>
              <div>Apps beerdigt: {stats.appsBuried}</div>
              <div>Pokale: {stats.unlockedAchievements}/{stats.achievementsTotal}</div>
            </div>
            <div className="rounded-lg border border-emerald-900/50 bg-[#0a1210] p-3">
              <div className="text-xs font-semibold text-emerald-100">Freigeschaltet</div>
              <div className="mt-2 max-h-52 space-y-1 overflow-y-auto text-[11px] text-emerald-300/80">
                {unlocked.length === 0 ? (
                  <div>Noch keine Achievements freigeschaltet.</div>
                ) : (
                  unlocked.map((a) => <div key={a.id}>• {a.title}</div>)
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn btn-primary text-xs" onClick={generate}>
                Bild erzeugen
              </button>
              <button
                type="button"
                className="btn btn-gold text-xs"
                disabled={!imageUrl}
                onClick={download}
              >
                PNG herunterladen
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-emerald-900/50 bg-[#0a1210] p-3">
            <div className="mb-2 text-xs font-semibold text-emerald-100">Vorschau</div>
            {imageUrl ? (
              <img src={imageUrl} alt="Share Vorschau" className="w-full rounded border border-emerald-900/60" />
            ) : (
              <div className="flex h-72 items-center justify-center rounded border border-dashed border-emerald-900/60 text-xs text-emerald-500">
                Noch kein Bild erzeugt.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

