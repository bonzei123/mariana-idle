import type { ReactNode } from 'react'

/** Überschrift mit ?-Hilfe: Hover/Fokus zeigt den Erklärtext. */
export function SectionTitle({
  title,
  help,
  as = 'h3',
  className = '',
  badge,
}: {
  title: ReactNode
  help?: string
  as?: 'h2' | 'h3'
  className?: string
  badge?: ReactNode
}) {
  const Tag = as
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Tag
        className={`font-display font-bold text-emerald-100 ${as === 'h2' ? 'text-lg' : ''} ${className}`}
      >
        {title}
      </Tag>
      {help && (
        <span className="group relative inline-flex shrink-0">
          <button
            type="button"
            className="flex h-5 w-5 items-center justify-center rounded-full border border-emerald-700/60 bg-emerald-950/80 text-[11px] font-bold text-emerald-300/90 hover:border-emerald-500/70 hover:text-emerald-100 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
            aria-label="Hilfe"
            title={help}
          >
            ?
          </button>
          <span
            role="tooltip"
            className="pointer-events-none absolute left-0 top-full z-40 mt-1.5 w-[min(18rem,calc(100vw-3rem))] max-w-[min(18rem,70vw)] rounded-lg border border-emerald-800/70 bg-[#07110c] px-2.5 py-2 text-left text-[11px] font-normal leading-snug text-emerald-200/80 opacity-0 shadow-xl shadow-black/50 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 sm:left-0"
          >
            {help}
          </span>
        </span>
      )}
      {badge}
    </div>
  )
}
