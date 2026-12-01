import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

export function CannabisLeaf({ size = 32, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" {...props}>
      <path
        d="M32 6c1.8 9.5 7.2 16.5 16.5 21.2C39 30 34.2 37.2 32 48.5 29.8 37.2 25 30 15.5 27.2 24.8 22.5 30.2 15.5 32 6Z"
        fill="#10b981"
      />
      <path
        d="M32 14c1.1 6.2 4.5 10.6 10.2 13.6-5.7 1.6-8.8 6.2-10.2 13.8-1.4-7.6-4.5-12.2-10.2-13.8C27.5 24.6 30.9 20.2 32 14Z"
        fill="#34d399"
        opacity="0.9"
      />
      <path d="M32 20v28" stroke="#064e3b" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M18 28c6 2 10 6 12 14M46 28c-6 2-10 6-12 14"
        stroke="#059669"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="32" cy="22" r="1.6" fill="#a7f3d0" />
      <circle cx="28" cy="30" r="1.1" fill="#6ee7b7" />
      <circle cx="36" cy="28" r="1.2" fill="#6ee7b7" />
    </svg>
  )
}

export function ResinousBud({ size = 96, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      className={className}
      {...props}
    >
      <defs>
        <radialGradient id="budCore" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="45%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#064e3b" />
        </radialGradient>
        <radialGradient id="trichomeGlow" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#fef9c3" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Calyx clusters */}
      <ellipse cx="64" cy="72" rx="28" ry="34" fill="url(#budCore)" />
      <ellipse cx="48" cy="68" rx="16" ry="22" fill="#059669" opacity="0.85" />
      <ellipse cx="80" cy="66" rx="15" ry="20" fill="#34d399" opacity="0.75" />
      <ellipse cx="64" cy="52" rx="18" ry="20" fill="#10b981" />
      <ellipse cx="56" cy="58" rx="10" ry="14" fill="#047857" />
      <ellipse cx="72" cy="56" rx="9" ry="13" fill="#6ee7b7" opacity="0.8" />
      {/* Sugar leaves */}
      <path
        d="M40 78c-10 4-18 2-22-4 8 0 14-4 18-10 2 6 4 10 4 14Z"
        fill="#059669"
      />
      <path
        d="M88 76c10 4 18 2 22-4-8 0-14-4-18-10-2 6-4 10-4 14Z"
        fill="#10b981"
      />
      <path
        d="M64 38c-2-10 2-18 8-22-2 8 0 14 4 20-4 0-8 0-12 2Z"
        fill="#34d399"
      />
      {/* Trichomes */}
      <g fill="#fef08a">
        <circle cx="52" cy="50" r="1.8" />
        <circle cx="70" cy="46" r="1.5" />
        <circle cx="60" cy="62" r="1.7" />
        <circle cx="78" cy="58" r="1.4" />
        <circle cx="46" cy="66" r="1.3" />
        <circle cx="68" cy="74" r="1.6" />
        <circle cx="58" cy="80" r="1.2" />
        <circle cx="74" cy="70" r="1.3" />
        <circle cx="54" cy="70" r="1.1" />
      </g>
      <circle cx="64" cy="58" r="22" fill="url(#trichomeGlow)" opacity="0.35" />
      {/* Stem / seal ring */}
      <ellipse cx="64" cy="104" rx="14" ry="5" fill="#064e3b" />
      <rect x="58" y="96" width="12" height="10" rx="2" fill="#065f46" />
      {/* Club stamp hint */}
      <circle cx="64" cy="100" r="6" stroke="#f59e0b" strokeWidth="1.2" fill="none" opacity="0.7" />
    </svg>
  )
}

export function GrowLamp({ size = 48, purple = false, ...props }: IconProps & { purple?: boolean }) {
  const glow = purple ? '#a855f7' : '#e2e8f0'
  const core = purple ? '#c084fc' : '#f8fafc'
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" {...props}>
      <rect x="18" y="8" width="28" height="10" rx="2" fill="#1e293b" />
      <rect x="22" y="18" width="20" height="6" rx="1" fill="#334155" />
      <path d="M24 24h16l8 22H16l8-22Z" fill={glow} opacity="0.25" className="led-cone" />
      <rect x="26" y="20" width="12" height="3" rx="1" fill={core} />
      <circle cx="32" cy="12" r="2" fill={glow} />
    </svg>
  )
}

export function GmbHBriefcase({ size = 40, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" {...props}>
      <rect x="10" y="22" width="44" height="30" rx="4" fill="#0f766e" />
      <rect x="10" y="22" width="44" height="10" rx="3" fill="#115e59" />
      <rect x="24" y="14" width="16" height="10" rx="2" fill="#134e4a" />
      <rect x="28" y="32" width="8" height="6" rx="1" fill="#f59e0b" />
      <path d="M14 32h36" stroke="#042f2e" strokeWidth="1.5" />
      <text x="32" y="48" textAnchor="middle" fill="#a7f3d0" fontSize="8" fontFamily="monospace">
        GmbH
      </text>
    </svg>
  )
}

export function PlantSprite({
  stage,
  moldy = false,
  size = 40,
}: {
  stage: number // 0..1
  moldy?: boolean
  size?: number
}) {
  const h = 16 + stage * 28
  const bud = stage > 0.55
  const leafColor = moldy ? '#65a30d' : stage > 0.8 ? '#10b981' : '#34d399'
  return (
    <svg width={size} height={size + 8} viewBox="0 0 40 48" fill="none">
      <rect x="18" y={44 - h} width="4" height={h} rx="1" fill="#14532d" />
      {stage > 0.2 && (
        <>
          <path d={`M20 ${42 - h + 10}c-8 2-12 0-14-4 6 0 10-2 12-6`} fill={leafColor} />
          <path d={`M20 ${42 - h + 10}c8 2 12 0 14-4-6 0-10-2-12-6`} fill={leafColor} />
        </>
      )}
      {stage > 0.4 && (
        <>
          <path d={`M20 ${40 - h + 16}c-6 3-10 1-11-2 5 0 8-2 10-5`} fill={leafColor} opacity="0.85" />
          <path d={`M20 ${40 - h + 16}c6 3 10 1 11-2-5 0-8-2-10-5`} fill={leafColor} opacity="0.85" />
        </>
      )}
      {bud && (
        <ellipse
          cx="20"
          cy={40 - h + 6}
          rx={4 + stage * 3}
          ry={5 + stage * 4}
          fill={moldy ? '#4d7c0f' : '#059669'}
        />
      )}
      {stage > 0.75 && !moldy && (
        <g fill="#fef08a">
          <circle cx="18" cy={38 - h + 6} r="0.8" />
          <circle cx="22" cy={40 - h + 4} r="0.7" />
          <circle cx="20" cy={36 - h + 8} r="0.6" />
        </g>
      )}
      {moldy && stage > 0.3 && (
        <ellipse cx="20" cy={30} rx="12" ry="6" fill="#84cc16" opacity="0.25" className="mold-fog" />
      )}
    </svg>
  )
}

export function VereinStamp({ size = 72, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" fill="none" {...props}>
      <circle cx="48" cy="48" r="40" stroke="#10b981" strokeWidth="3" fill="#0d1712" />
      <circle cx="48" cy="48" r="32" stroke="#065f46" strokeWidth="1.5" strokeDasharray="4 3" />
      <path
        d="M48 22c1.2 6 4.5 10.5 11 13.5-6.5 1.5-9.5 5.8-11 13.5-1.5-7.7-4.5-12-11-13.5 6.5-3 9.8-7.5 11-13.5z"
        fill="#10b981"
      />
      <path
        d="M48 28c0.7 3.8 2.6 6.5 6.5 8.4-3.9 0.9-5.7 3.5-6.5 8.4-0.8-4.9-2.6-7.5-6.5-8.4 3.9-1.9 5.8-4.6 6.5-8.4z"
        fill="#6ee7b7"
        opacity="0.85"
      />
      <text
        x="48"
        y="72"
        textAnchor="middle"
        fill="#a7f3d0"
        fontSize="7"
        fontFamily="Syne, sans-serif"
        fontWeight="700"
      >
        CSC MARIANA
      </text>
    </svg>
  )
}

export function ParticleLeaf({ size = 16, ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" {...props}>
      <path
        d="M12 2c.6 4 2.5 7 6.5 9-4 .8-5.8 3.5-6.5 8-.7-4.5-2.5-7.2-6.5-8C9.5 9 11.4 6 12 2Z"
        fill="#34d399"
      />
    </svg>
  )
}
