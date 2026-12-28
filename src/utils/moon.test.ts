import { describe, expect, it } from 'vitest'
import { litPath } from './moon'

/** Area enclosed by the outer half circle and the elliptical terminator. */
function litArea(path: string, radius: number) {
  const [, terminator = 0, sweep = 0] = /A [\d.]+ [\d.]+ 0 0 0 .*A [\d.]+ ([\d.]+) 0 0 ([01])/.exec(path)!.map(Number)
  const half = (Math.PI * radius * radius) / 2
  const bulge = (Math.PI * radius * terminator) / 2
  return sweep === 1 ? half - bulge : half + bulge
}

describe('litPath', () => {
  it.each([0, 0.1, 0.43, 0.5, 0.71, 1])('lights exactly %d of the disc', (fraction) => {
    expect(litArea(litPath(fraction, 10), 10) / (Math.PI * 100)).toBeCloseTo(fraction, 3)
  })

  it('clamps values outside 0 to 1', () => {
    expect(litPath(1.4, 10)).toBe(litPath(1, 10))
    expect(litPath(-1, 10)).toBe(litPath(0, 10))
  })
})
