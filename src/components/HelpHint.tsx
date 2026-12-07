import type { ReactNode } from 'react'

/** Inline ?-Hilfe neben Labels (Hover/Fokus). */
export function HelpHint({
  help,
  className = '',
}: {
  help: string
  className?: string
}) {
  return (
    <span className={`group relative inline-flex shrink-0 align-middle ${className}`}>
      <button
        type="button"
        className="flex h-4 w-4 items-center justify-center rounded-full border border-emerald-700/60 bg-emerald-950/80 text-[10px] font-bold leading-none text-emerald-300/90 hover:border-emerald-500/70 hover:text-emerald-100 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
        aria-label="Hilfe"
        title={help}
      >
        ?
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-full z-40 mt-1.5 w-[min(18rem,calc(100vw-3rem))] -translate-x-1/2 rounded-lg border border-emerald-800/70 bg-[#07110c] px-2.5 py-2 text-left text-[11px] font-normal leading-snug text-emerald-200/80 opacity-0 shadow-xl shadow-black/50 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 sm:left-0 sm:translate-x-0"
      >
        {help}
      </span>
    </span>
  )
}

export function LabelWithHelp({
  children,
  help,
  className = '',
}: {
  children: ReactNode
  help: string
  className?: string
}) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <span>{children}</span>
      <HelpHint help={help} />
    </span>
  )
}
