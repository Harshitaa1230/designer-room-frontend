import { describe, expect, it } from 'vitest'
import { columnWidth } from './grid'
import { gridAreasString } from './cssgrid'

describe('layout grid math', () => {
  it('calculates grid columns after gutters and margins', () => {
    expect(columnWidth(1200, 12, 24, 24)).toBeCloseTo(74)
  })
  it('serializes rectangular areas and rejects non-rectangular shapes', () => {
    expect(gridAreasString([['head', 'head'], ['main', 'side']])).toContain('"head head"')
    expect(() => gridAreasString([['main', 'main'], ['main', 'side']])).toThrow(/rectangle/)
  })
})
