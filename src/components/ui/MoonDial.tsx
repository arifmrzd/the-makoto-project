import { animate, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import * as m from 'framer-motion/m'
import { useEffect, useId } from 'react'
import { litPath } from '@/utils/moon'
import { MOON_TILT } from './MoonPhase'

const RADIUS = 100
const MARIA = [
  [-34, 22, 25],
  [6, 40, 17],
  [32, 8, 21],
  [-8, -14, 13],
  [-48, -22, 11],
  [24, -42, 9],
] as const

/** The large moon. It waxes to its new value, which is the one moving thing on the page. */
export function MoonDial({ value, className }: { value: number; className?: string }) {
  const clipId = useId()
  const reduceMotion = useReducedMotion()
  const lit = useMotionValue(0)
  const path = useTransform(lit, (fraction) => litPath(fraction, RADIUS))

  useEffect(() => {
    if (reduceMotion) {
      lit.set(value)
      return
    }
    const animation = animate(lit, value, { duration: 0.9, ease: 'easeInOut' })
    return () => animation.stop()
  }, [lit, value, reduceMotion])

  return (
    <svg viewBox="-102 -102 204 204" className={className} aria-hidden="true">
      <circle r={RADIUS} className="fill-moon-dark" />
      <g transform={MOON_TILT}>
        <clipPath id={clipId}>
          <m.path d={path} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <circle r={RADIUS} className="fill-moon-lit" />
          <g className="fill-moon-dark opacity-20">
            {MARIA.map(([cx, cy, r]) => (
              <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={r} />
            ))}
          </g>
        </g>
      </g>
    </svg>
  )
}
