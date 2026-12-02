import { useEffect } from 'react'
import { useGameStore } from '../store/gameStore'

export function Toast() {
  const toast = useGameStore((s) => s.uiToast)
  const clearToast = useGameStore((s) => s.clearToast)
  const reduced = useGameStore((s) => s.settings.reducedMotion)

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => clearToast(), 3200)
    return () => clearTimeout(id)
  }, [toast, clearToast])

  if (!toast) return null

  const tone =
    toast.tone === 'shady'
      ? 'border-amber-700/60 bg-amber-950/90 text-amber-100'
      : toast.tone === 'warn'
        ? 'border-rose-800/60 bg-rose-950/90 text-rose-100'
        : 'border-emerald-700/60 bg-emerald-950/90 text-emerald-100'

  return (
    <div
      className={`pointer-events-none fixed bottom-20 left-1/2 z-[60] max-w-[min(92vw,24rem)] -translate-x-1/2 rounded-lg border px-3 py-2 text-center text-xs shadow-lg md:bottom-6 ${tone} ${
        reduced ? '' : 'animate-[float-up_0.35s_ease-out]'
      }`}
      role="status"
    >
      {toast.text}
    </div>
  )
}
