import type { ReactNode } from 'react'

type Tone = 'harvest' | 'cure' | 'dispense' | 'stammtisch' | 'pr'

const TONE: Record<
  Tone,
  { ring: string; glow: string; fill: string; label: string; bar: string }
> = {
  harvest: {
    ring: 'border-emerald-500/50',
    glow: 'rgba(16,185,129,0.35)',
    fill: 'from-emerald-700/80 to-emerald-950',
    label: 'text-emerald-200',
    bar: 'bg-emerald-400',
  },
  cure: {
    ring: 'border-lime-500/45',
    glow: 'rgba(163,230,53,0.3)',
    fill: 'from-lime-800/70 to-emerald-950',
    label: 'text-lime-200',
    bar: 'bg-lime-400',
  },
  dispense: {
    ring: 'border-amber-500/50',
    glow: 'rgba(245,158,11,0.35)',
    fill: 'from-amber-700/75 to-[#1a1208]',
    label: 'text-amber-200',
    bar: 'bg-amber-400',
  },
  stammtisch: {
    ring: 'border-violet-500/50',
    glow: 'rgba(167,139,250,0.35)',
    fill: 'from-violet-800/75 to-[#12081a]',
    label: 'text-violet-200',
    bar: 'bg-violet-400',
  },
  pr: {
    ring: 'border-sky-500/50',
    glow: 'rgba(56,189,248,0.35)',
    fill: 'from-sky-800/75 to-[#081018]',
    label: 'text-sky-200',
    bar: 'bg-sky-400',
  },
}

export function ActionPad({
  tone,
  title,
  subtitle,
  icon,
  disabled,
  ready = true,
  cooldownFrac = 0,
  /** 0..1 aktive Station (füllt sich) – statt Spam-CD */
  progressFrac = 0,
  busy = false,
  onClick,
}: {
  tone: Tone
  title: string
  subtitle?: string
  icon: ReactNode
  disabled?: boolean
  /** Bereit zum Klicken → Pulse/Glow */
  ready?: boolean
  /** 0 = ready, 1 = full cooldown */
  cooldownFrac?: number
  progressFrac?: number
  busy?: boolean
  onClick: () => void
}) {
  const t = TONE[tone]
  const onCd = cooldownFrac > 0.02
  const working = busy || progressFrac > 0.02
  const live = !disabled && ready && !onCd && !working

  return (
    <button
      type="button"
      disabled={disabled || onCd || !ready || working}
      onClick={onClick}
      className={`group relative flex min-w-[7.5rem] flex-1 flex-col items-center gap-2 rounded-2xl border px-3 py-3 text-center transition duration-150 ${
        t.ring
      } bg-gradient-to-b ${t.fill} ${
        live ? 'action-pad-ready cursor-pointer hover:-translate-y-0.5' : 'opacity-55'
      } ${working ? 'opacity-90' : ''} disabled:cursor-not-allowed disabled:hover:translate-y-0`}
      style={
        live
          ? { boxShadow: `0 0 22px ${t.glow}, inset 0 0 18px rgba(255,255,255,0.04)` }
          : working
            ? { boxShadow: `0 0 16px ${t.glow}` }
            : undefined
      }
    >
      <span className="pointer-events-none absolute inset-0 rounded-2xl bg-[radial-gradient(circle_at_50%_35%,rgba(255,255,255,0.08),transparent_55%)]" />
      <span
        className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-full border ${t.ring} bg-[#07110c]/85 ${
          live ? 'action-pad-icon' : ''
        }`}
      >
        {icon}
      </span>
      <span className="relative z-10">
        <span className={`block font-display text-sm font-bold leading-tight ${t.label}`}>
          {title}
        </span>
        {subtitle && (
          <span className="mt-0.5 block text-[10px] leading-snug text-emerald-200/55">
            {subtitle}
          </span>
        )}
      </span>
      {(onCd || working) && (
        <span className="relative z-10 h-1.5 w-full max-w-[5.5rem] overflow-hidden rounded-full bg-black/40">
          <span
            className={`block h-full ${t.bar} transition-[width] duration-150`}
            style={{
              width: `${Math.max(
                0,
                Math.min(
                  100,
                  working ? progressFrac * 100 : (1 - cooldownFrac) * 100,
                ),
              )}%`,
            }}
          />
        </span>
      )}
    </button>
  )
}

export function HarvestIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden>
      <path
        d="M20 6c1 6 4 10 10 13-6 2-9 6-10 13-1-7-4-11-10-13 6-3 9-7 10-13Z"
        fill="#34d399"
      />
      <path d="M12 28h16" stroke="#a7f3d0" strokeWidth="2" strokeLinecap="round" />
      <path d="M14 32h12" stroke="#6ee7b7" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
      <circle cx="20" cy="18" r="2" fill="#ecfdf5" />
    </svg>
  )
}

export function CureIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden>
      <path d="M10 26c4-8 8-12 10-18 2 6 6 10 10 18" stroke="#a3e635" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M14 22h12" stroke="#bef264" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 30l6-4 4 3 6-5 8 6" stroke="#d9f99d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="20" cy="12" r="1.5" fill="#ecfccb" />
    </svg>
  )
}

export function DispenseIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden>
      <rect x="11" y="14" width="18" height="16" rx="3" fill="#f59e0b" opacity="0.9" />
      <path d="M15 14v-2a5 5 0 0 1 10 0v2" stroke="#fde68a" strokeWidth="2" />
      <path d="M16 22h8M16 26h5" stroke="#78350f" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="28" cy="12" r="3" fill="#fef3c7" />
    </svg>
  )
}

export function StammtischIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden>
      <rect x="8" y="12" width="24" height="16" rx="3" fill="#7c3aed" opacity="0.85" />
      <circle cx="16" cy="20" r="3" fill="#ede9fe" />
      <circle cx="24" cy="20" r="3" fill="#c4b5fd" />
      <path d="M12 28c2-3 5-4 8-4s6 1 8 4" stroke="#ddd6fe" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M20 8v3M17 9.5l3 1.5 3-1.5" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function PrIcon({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden>
      <path d="M10 28V12h12l6 6v10H10Z" fill="#0ea5e9" opacity="0.9" />
      <path d="M22 12v6h6" stroke="#e0f2fe" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14 20h10M14 24h7" stroke="#082f49" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="30" cy="14" r="3.5" fill="#7dd3fc" />
    </svg>
  )
}
