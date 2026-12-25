import { describe, expect, it } from 'vitest'
import { buildPalette, DEFAULT_PRIMARY, normalizeHex } from './palette'

describe('palette', () => {
  it('builds 11 shades for the default primary with assignedShade 500', () => {
    const palette = buildPalette(DEFAULT_PRIMARY)

    expect(palette.primary).toBe('#FF5A00')
    expect(palette.assignedShade).toBe(500)
    expect(palette.shades).toHaveLength(11)
    expect(palette.shades.find((entry) => entry.shade === palette.assignedShade)?.hex).toBe('#FF5A00')
  })

  it("normalizes ' f60 ' to '#FF6600'", () => {
    expect(normalizeHex(' f60 ')).toBe('#FF6600')
  })

  it("returns null for 'red'", () => {
    expect(normalizeHex('red')).toBeNull()
  })
})
