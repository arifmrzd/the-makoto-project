import { litPath } from '@/utils/moon'

/** Tilts the crescent slightly, the way it hangs low over the equator. */
export const MOON_TILT = 'rotate(-20)'

interface MoonPhaseProps {
  /** Lit share from 0 to 1. `null` means nothing was recorded. */
  value: number | null
  size?: number
  className?: string
}

/** Decorative by itself: the number it shows must also be available as text nearby. */
export function MoonPhase({ value, size = 24, className }: MoonPhaseProps) {
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} className={className} aria-hidden="true">
      {value === null ? (
        <circle r="10" className="fill-none stroke-line-strong" strokeWidth="1.25" strokeDasharray="2.4 2.4" />
      ) : (
        <>
          <circle r="10.5" className="fill-moon-dark stroke-line-strong" strokeWidth="0.75" />
          {value > 0 && <path d={litPath(value, 10.5)} transform={MOON_TILT} className="fill-moon-lit" />}
        </>
      )}
    </svg>
  )
}
