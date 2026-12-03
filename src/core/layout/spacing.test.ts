import { describe, expect, it } from 'vitest'
import { buildSpacing } from './spacing'
import { fluidSpace, evaluateFluidSpace } from './fluidSpace'

describe('layout spacing', () => {
  it('builds a geometric scale with stable token names', () => {
    expect(buildSpacing({ base: 4, method: 'geometric', ratio: 1.5, steps: 3, unit: 'rem' }).map(({ name, px }) => [name, px]))
      .toEqual([['space-1', 4], ['space-2', 6], ['space-3', 9]])
  })

  it('creates fluid CSS and clamps values at viewport boundaries', () => {
    expect(fluidSpace(8, 16, 360, 1440)).toContain('clamp(')
    expect(evaluateFluidSpace(8, 16, 360, 1440, 320)).toBe(8)
    expect(evaluateFluidSpace(8, 16, 360, 1440, 1440)).toBe(16)
  })
})
