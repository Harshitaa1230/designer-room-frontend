import { describe, expect, it } from 'vitest'
import { generatePalette } from '@dr/color-engine'
import { paletteTokens } from '@/core/components/adapters/palette'
import { generateBuilderPreview } from './builderPreview'
import type { PaletteConfig } from '@dr/color-engine'

function v2Config(overrides: Record<string, string> = {}, themeOverrides?: Record<string, Record<string, string>>): PaletteConfig {
  return {
    schemaVersion: 1,
    engineVersion: 2,
    baseColors: { primary: '#f97316', secondary: null, accent: null },
    harmonyMode: 'analogous',
    overrides,
    locks: [],
    themeModes: { light: true, dark: true },
    neutralTint: 'warm',
    extensions: {
      colorEngineVersion: 2,
      ...(themeOverrides ? { themeOverrides } : {}),
    },
  }
}

function withoutRoleBaseOverrides(config: PaletteConfig): PaletteConfig {
  const overrides = { ...config.overrides }
  for (const role of ['primary', 'secondary', 'accent', 'neutral'] as const) delete overrides[`${role}.base`]
  const extensionOverrides = config.extensions?.['themeOverrides']
  if (!extensionOverrides || typeof extensionOverrides !== 'object' || Array.isArray(extensionOverrides)) return { ...config, overrides }
  const themes = { ...(extensionOverrides as Record<string, Record<string, string>>) }
  for (const theme of ['light', 'dark']) {
    if (!themes[theme]) continue
    themes[theme] = { ...themes[theme] }
    for (const role of ['primary', 'secondary', 'accent', 'neutral'] as const) delete themes[theme][`${role}.base`]
  }
  return { ...config, overrides, extensions: { ...config.extensions, themeOverrides: themes } }
}

describe('generateBuilderPreview', () => {
  it('applies theme-specific V2 overrides while global overrides keep precedence', () => {
    const config = v2Config(
      {
        'primary.600': '#111111',
        'secondary.base': '#abcdef',
        'semantic.success.base': '#222222',
        'background.base': '#333333',
      },
      {
        light: {
          'primary.600': '#aaaaaa',
        'secondary.base': '#121212',
          'primary.700': '#444444',
          'semantic.warning.base': '#555555',
          'background.base': '#666666',
          'surface.base': '#777777',
        },
        dark: {
          'primary.600': '#bbbbbb',
        'secondary.base': '#343434',
          'primary.700': '#888888',
          'semantic.warning.base': '#999999',
          'background.base': '#aaaaaa',
          'surface.base': '#bbbbbb',
        },
      },
    )

    const light = generateBuilderPreview(config, 'light')
    const dark = generateBuilderPreview(config, 'dark')

    expect(light.primary[600]).toBe('#111111')
    expect(light.primary[700]).toBe('#444444')
    expect(paletteTokens(light, config, 'light')['color.secondary.base']).toBe('#abcdef')
    expect(light.semantic.success).toBe('#222222')
    expect(light.semantic.warning).toBe('#555555')
    expect(light.meta.background).toBe('#333333')
    expect(light.meta.surface).toBe('#777777')
    expect(dark.primary[600]).toBe('#111111')
    expect(dark.primary[700]).toBe('#888888')
    expect(paletteTokens(dark, config, 'dark')['color.secondary.base']).toBe('#abcdef')
    expect(dark.semantic.warning).toBe('#999999')
    expect(dark.meta.background).toBe('#333333')
    expect(dark.meta.surface).toBe('#bbbbbb')

    const themeOnly = v2Config({}, config.extensions?.['themeOverrides'] as Record<string, Record<string, string>>)
    expect(paletteTokens(generateBuilderPreview(themeOnly, 'light'), themeOnly, 'light')['color.secondary.base']).toBe('#121212')
    expect(paletteTokens(generateBuilderPreview(themeOnly, 'dark'), themeOnly, 'dark')['color.secondary.base']).toBe('#343434')
  })

  it('leaves V1 preview generation unchanged when theme overrides are present', () => {
    const config: PaletteConfig = {
      ...v2Config({}, { light: { 'primary.600': '#123456' } }),
      engineVersion: 1,
      extensions: { colorEngineVersion: 1, themeOverrides: { light: { 'primary.600': '#123456' } } },
    }

    expect(generateBuilderPreview(config, 'light')).toEqual(generatePalette(config, 0, 'light'))
  })

  it('treats V2 role base overrides as aliases for global, light, dark, and combined cases', () => {
    const roles = ['primary', 'secondary', 'accent', 'neutral'] as const
    const baseValues = {
      'primary.base': '#111111',
      'secondary.base': '#222222',
      'accent.base': '#333333',
      'neutral.base': '#444444',
    }
    const globalConfig = v2Config(baseValues)
    const lightOnlyConfig = v2Config({}, { light: baseValues })
    const darkOnlyConfig = v2Config({}, { dark: baseValues })
    const combinedConfig = v2Config(
      { ...baseValues, 'semantic.success.base': '#555555', 'background.base': '#666666', 'surface.base': '#777777' },
      {
        light: { ...baseValues, 'primary.base': '#888888', 'semantic.success.base': '#999999', 'semantic.warning.base': '#aaaaaa', 'background.base': '#bbbbbb', 'surface.base': '#cccccc' },
        dark: { ...baseValues, 'primary.base': '#dddddd', 'semantic.success.base': '#eeeeee', 'semantic.warning.base': '#f0f0f0', 'background.base': '#f1f1f1', 'surface.base': '#f2f2f2' },
      },
    )

    const scenarios = [
      { config: globalConfig, baseFor: () => baseValues },
      { config: lightOnlyConfig, baseFor: (theme: 'light' | 'dark') => theme === 'light' ? baseValues : null },
      { config: darkOnlyConfig, baseFor: (theme: 'light' | 'dark') => theme === 'dark' ? baseValues : null },
      { config: combinedConfig, baseFor: () => ({ ...baseValues, 'primary.base': '#111111' }) },
    ] as const

    for (const theme of ['light', 'dark'] as const) {
      for (const scenario of scenarios) {
        const actual = generateBuilderPreview(scenario.config, theme)
        // Non-base settings such as a background override can legitimately
        // reshape scales through their contrast constraints, so compare each
        // case with the same config after removing only scalar role aliases.
        const baseline = generateBuilderPreview(withoutRoleBaseOverrides(scenario.config), theme)
        const expectedBases = scenario.baseFor(theme)
        const tokens = paletteTokens(actual, scenario.config, theme)
        for (const role of roles) {
          expect(actual[role]).toEqual(baseline[role])
          expect(tokens[`color.${role}.base`]).toBe(expectedBases?.[`${role}.base`] ?? baseline[role][500])
        }
      }

      const combined = generateBuilderPreview(combinedConfig, theme)
      const combinedTokens = paletteTokens(combined, combinedConfig, theme)
      expect(combined.semantic.success).toBe('#555555')
      expect(combined.semantic.warning).toBe(theme === 'light' ? '#aaaaaa' : '#f0f0f0')
      expect(combinedTokens['color.background']).toBe('#666666')
      expect(combinedTokens['color.surface']).toBe('#777777')
    }
  })
})
