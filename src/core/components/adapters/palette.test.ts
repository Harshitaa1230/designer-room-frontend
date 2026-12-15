import { describe, expect, it } from 'vitest'
import { paletteTokens } from './palette'

const scale = Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((shade) => [shade, `#${String(shade).padStart(6, '0')}`]))

describe('paletteTokens', () => {
  it('maps generated string semantic colors and the base alias exposed by the preview', () => {
    const tokens = paletteTokens({
      primary: scale,
      secondary: scale,
      accent: scale,
      neutral: scale,
      semantic: { success: '#123456', warning: '#234567', error: '#345678', info: '#456789' },
    })

    expect(tokens['color.primary.base']).toBe(scale[500])
    expect(tokens['color.semantic.success']).toBe('#123456')
    expect(tokens['color.semantic.warning']).toBe('#234567')
    expect(tokens['color.semantic.error']).toBe('#345678')
    expect(tokens['color.semantic.info']).toBe('#456789')
  })

  it('keeps accepting the older object-shaped semantic adapter input', () => {
    const tokens = paletteTokens({
      primary: scale,
      secondary: scale,
      accent: scale,
      neutral: scale,
      semantic: { success: { base: '#123456' } },
    })

    expect(tokens['color.semantic.success']).toBe('#123456')
  })

  it('adds background and surface only as V2 scalar tokens', () => {
    const base = {
      primary: scale,
      secondary: scale,
      accent: scale,
      neutral: scale,
      semantic: { success: '#123456', warning: '#234567', error: '#345678', info: '#456789' },
    }

    const v2Tokens = paletteTokens({ ...base, meta: { engineVersion: 2, background: '#101112', surface: '#202122' } })
    expect(v2Tokens['color.background']).toBe('#101112')
    expect(v2Tokens['color.surface']).toBe('#202122')
    expect(Object.keys(v2Tokens).some((name) => name.startsWith('color.background.'))).toBe(false)
    expect(Object.keys(v2Tokens).some((name) => name.startsWith('color.surface.'))).toBe(false)

    const v1Tokens = paletteTokens({ ...base, meta: { engineVersion: 1, background: '#101112', surface: '#202122' } })
    expect(v1Tokens).not.toHaveProperty('color.background')
    expect(v1Tokens).not.toHaveProperty('color.surface')
  })
})
