/**
 * Outline of the lit part of a moon centred on 0,0, lit from below.
 * The terminator is half an ellipse, so the lit area equals `fraction` of the disc exactly.
 */
export function litPath(fraction: number, radius: number): string {
  const lit = Math.min(1, Math.max(0, fraction))
  const terminator = (radius * Math.abs(1 - 2 * lit)).toFixed(3)
  const sweep = lit < 0.5 ? 1 : 0
  return `M ${-radius} 0 A ${radius} ${radius} 0 0 0 ${radius} 0 A ${radius} ${terminator} 0 0 ${sweep} ${-radius} 0 Z`
}
