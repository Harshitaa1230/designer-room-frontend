import { describe, expect, it } from 'vitest'
import {
  HARMONY_SHIFTS,
  deriveBasesV2,
  normalizeHue,
  oklchInfo,
  shortestHueDistance,
  type HarmonyMode,
  type PaletteConfig,
} from '@dr/color-engine'
import { resolveHarmonyConfig } from './harmony'

function makeConfig(overrides: Partial<PaletteConfig> = {}): PaletteConfig {
  return {
    schemaVersion: 1,
    engineVersion: 2,
    baseColors: { primary: '#862734', secondary: null, accent: null },
    harmonyMode: 'analogous',
    overrides: {},
    locks: [],
    themeModes: { light: true, dark: true },
    neutralTint: 'warm',
    ...overrides,
  }
}

function hueDistance(from: string, to: string): number {
  return Math.abs(shortestHueDistance(oklchInfo(from).h, oklchInfo(to).h))
}

function hueOffset(primary: string, target: string, shift: number): number {
  const expected = normalizeHue(oklchInfo(primary).h + shift)
  return Math.abs(shortestHueDistance(expected, oklchInfo(target).h))
}

describe('resolveHarmonyConfig', () => {
  it('keeps analogous secondary and accent within 30 degrees of the primary', () => {
    for (const primary of ['#862734', '#ff6a00', '#1f6feb']) {
      const config = makeConfig({ baseColors: { primary, secondary: null, accent: null } })
      const resolved = resolveHarmonyConfig(config)
      const bases = deriveBasesV2(resolved, 0)

      expect(hueOffset(primary, bases.secondary, 30)).toBeLessThan(1.5)
      expect(hueOffset(primary, bases.accent, -30)).toBeLessThan(1.5)
    }
  })

  it('keeps the engine’s separation guard from pushing analogous roles apart', () => {
    const config = makeConfig()
    const unresolved = deriveBasesV2(config, 0)
    const resolved = deriveBasesV2(resolveHarmonyConfig(config), 0)

    // Regression: the engine pushed #862734's secondary to ~57°, 40° from the
    // primary. Resolving the bases keeps the true 30° analogous offset.
    expect(hueDistance(config.baseColors.primary, unresolved.secondary)).toBeGreaterThan(30.5)
    expect(hueOffset(config.baseColors.primary, resolved.secondary, 30)).toBeLessThan(1.5)
  })

  it.each<[HarmonyMode, number, number]>([
    ['complementary', 180, 24],
    ['triadic', 120, 240],
    ['split-complementary', 150, 210],
    ['tetradic', 90, 180],
    ['monochrome', 0, 0],
  ])('keeps %s on its documented hue offsets', (harmonyMode, secondaryShift, accentShift) => {
    const config = makeConfig({ harmonyMode })
    const resolved = resolveHarmonyConfig(config)
    const bases = deriveBasesV2(resolved, 0)
    const primary = config.baseColors.primary

    expect(hueOffset(primary, bases.secondary, secondaryShift)).toBeLessThan(1.5)
    expect(hueOffset(primary, bases.accent, accentShift)).toBeLessThan(1.5)
    expect(HARMONY_SHIFTS[harmonyMode]).toEqual({ secondary: secondaryShift, accent: accentShift })
  })

  it('preserves explicit user bases instead of deriving them', () => {
    const config = makeConfig({
      baseColors: { primary: '#862734', secondary: '#00ff00', accent: '#0000ff' },
    })
    expect(resolveHarmonyConfig(config)).toBe(config)

    const halfExplicit = makeConfig({
      baseColors: { primary: '#862734', secondary: '#00ff00', accent: null },
    })
    const resolved = resolveHarmonyConfig(halfExplicit)
    expect(resolved.baseColors.secondary).toBe('#00ff00')
    expect(hueOffset('#862734', resolved.baseColors.accent!, -30)).toBeLessThan(1.5)
  })

  it('returns monochrome configs untouched', () => {
    const config = makeConfig({ harmonyMode: 'monochrome' })
    expect(resolveHarmonyConfig(config)).toBe(config)
  })
})
