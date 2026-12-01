import { describe, expect, it } from 'vitest'
import {
  SHADES,
  colorFromHsv,
  colorToHsv,
  formatColorValue,
  generatePalette,
  isEdited,
  isRoleEdited,
  isRoleLocked,
  parseColorValue,
  resetOverride,
  regenerateUnlocked,
  setOverride,
  toggleRoleLock,
  type ColorFormat,
  type PaletteConfig,
} from '@dr/color-engine'

function channels(hex: string): number[] {
  const value = hex.replace('#', '')
  return [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16))
}

function maxChannelDifference(a: string, b: string): number {
  const left = channels(a)
  const right = channels(b)
  return Math.max(...left.map((channel, index) => Math.abs(channel - right[index])))
}

function makeConfig(): PaletteConfig {
  return {
    schemaVersion: 1,
    baseColors: { primary: '#ff6a00', secondary: null, accent: null },
    harmonyMode: 'analogous',
    overrides: {},
    locks: [],
    themeModes: { light: true, dark: true },
    neutralTint: 'warm',
  }
}

describe('color engine', () => {
  it('is deterministic for the same config and seed', () => {
    const config = makeConfig()
    expect(generatePalette(config, 7)).toEqual(generatePalette(config, 7))
    expect(generatePalette(config, 7).primary[600]).not.toBe(generatePalette(config, 8).primary[600])
  })

  it('preserves locked roles while regenerating unlocked roles', () => {
    const config = toggleRoleLock(makeConfig(), 'primary')
    const before = generatePalette(config)
    const regenerated = regenerateUnlocked(config, 3)
    const after = generatePalette(regenerated)

    expect(isRoleLocked(regenerated, 'primary')).toBe(true)
    expect(after.primary).toEqual(before.primary)
    expect(after.secondary[600]).not.toBe(before.secondary[600])
    expect(isRoleEdited(regenerated, 'secondary')).toBe(true)
  })

  it('keeps a manual override on a locked role', () => {
    const config = setOverride(toggleRoleLock(makeConfig(), 'primary'), 'primary.500', '#123456')
    const regenerated = regenerateUnlocked(config, 5)

    expect(regenerated.overrides['primary.500']).toBe('#123456')
    expect(generatePalette(regenerated).primary[500]).toBe('#123456')
  })

  it('writes only documented override keys when regenerating', () => {
    const regenerated = regenerateUnlocked(makeConfig(), 2)
    const allowed = new Set<string>([
      ...(['primary', 'secondary', 'accent', 'neutral'] as const).flatMap((role) => [
        `${role}.base`,
        ...SHADES.map((shade) => `${role}.${shade}`),
      ]),
      'semantic.success.base',
      'semantic.warning.base',
      'semantic.error.base',
      'semantic.info.base',
    ])

    for (const key of Object.keys(regenerated.overrides)) {
      expect(allowed.has(key)).toBe(true)
    }
  })

  it('tracks edited colors and resets them to auto', () => {
    const config = makeConfig()
    const edited = setOverride(config, 'primary.600', '#123456')

    expect(isEdited(edited, 'primary.600')).toBe(true)
    expect(generatePalette(edited).primary[600]).toBe('#123456')
    expect(isEdited(resetOverride(edited, 'primary.600'), 'primary.600')).toBe(false)
  })
})

describe('color picker conversions', () => {
  const color = '#8b5cf6'

  it('preserves the color across every editable format', () => {
    expect(formatColorValue(color, 'hex')).toBe('#8B5CF6')
    const formats: ColorFormat[] = ['rgb', 'hsl', 'oklch']
    for (const format of formats) {
      const parsed = parseColorValue(formatColorValue(color, format), format)
      expect(parsed).not.toBeNull()
      expect(maxChannelDifference(parsed ?? '#000000', color)).toBeLessThanOrEqual(1)
    }
  })

  it('round trips HSV without shifting the color', () => {
    const values = colorToHsv(color)
    expect(maxChannelDifference(colorFromHsv(values), color)).toBeLessThanOrEqual(1)

    const grayscale = colorToHsv('#777777')
    expect(colorFromHsv({ ...grayscale, h: 210 })).toBe('#777777')
  })

  it('rejects invalid numeric values', () => {
    expect(parseColorValue('rgb(300, 0, 0)', 'rgb')).toBeNull()
    expect(parseColorValue('hsl(20, 120%, 40%)', 'hsl')).toBeNull()
    expect(parseColorValue('not a color', 'hex')).toBeNull()
  })
})
