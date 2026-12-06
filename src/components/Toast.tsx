import { useEffect } from 'react'
import { useGameStore } from '../store/gameStore'

export function Toast() {
  const toast = useGameStore((s) => s.uiToast)
  const queueLen = useGameStore((s) => s.toastQueue.length)
  const clearToast = useGameStore((s) => s.clearToast)
  const reduced = useGameStore((s) => s.settings.reducedMotion)

  useEffect(() => {
    if (!toast) return
    // Längere Texte (Wegschick-Story) länger stehen lassen
    const ms = toast.text.length > 80 ? 7_500 : 3_200
    const id = window.setTimeout(() => clearToast(), ms)
    return () => clearTimeout(id)
  }, [toast, clearToast])

  if (!toast) return null

  const tone =
    toast.tone === 'shady'
      ? 'border-amber-700/60 bg-amber-950/95 text-amber-100'
      : toast.tone === 'warn'
        ? 'border-rose-800/60 bg-rose-950/95 text-rose-100'
        : 'border-emerald-700/60 bg-emerald-950/95 text-emerald-100'

  return (
    <button
      type="button"
      className={`fixed bottom-20 left-1/2 z-[60] max-w-[min(92vw,26rem)] -translate-x-1/2 cursor-pointer rounded-lg border px-3 py-2.5 text-left text-xs shadow-lg md:bottom-6 ${tone} ${
        reduced ? '' : 'animate-[float-up_0.35s_ease-out]'
      }`}
      role="status"
      title="Tippen zum Schließen"
      onClick={() => clearToast()}
    >
      <span className="block leading-snug">{toast.text}</span>
      <span className="mt-1 flex items-center justify-between gap-2 text-[9px] opacity-55">
        <span>Tippen zum Wegklicken</span>
        {queueLen > 0 && <span>+{queueLen} wartend</span>}
      </span>
    </button>
  )
}
