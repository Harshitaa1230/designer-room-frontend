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
})
