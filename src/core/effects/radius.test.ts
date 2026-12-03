import { describe, expect, it } from 'vitest'
import { clampRadius, toRadiusCSS } from './radius'

describe('effect radius', () => {
  it('collapses corner values and scales them to fit', () => {
    expect(toRadiusCSS([8, 8, 8, 8])).toBe('8px')
    expect(toRadiusCSS([8, 12, 8, 12])).toBe('8px 12px')
    expect(clampRadius(100, 60, [80, 80, 80, 80])).toEqual([30, 30, 30, 30])
  })
})
