import { describe, expect, it } from 'vitest'
import { evaluateFluid, toClamp } from './fluid'

describe('fluid type sizes', () => {
  it('stays pinned at the minimum and maximum viewports', () => {
    const values = { minPx: 16, maxPx: 32, minVw: 360, maxVw: 1440 }
    expect(evaluateFluid(values, 320)).toBe(16)
    expect(evaluateFluid(values, 900)).toBeCloseTo(24)
    expect(evaluateFluid(values, 1600)).toBe(32)
  })

  it('produces a CSS clamp expression', () => {
    expect(toClamp(16, 32, 360, 1440)).toMatch(/^clamp\(/)
  })
})
