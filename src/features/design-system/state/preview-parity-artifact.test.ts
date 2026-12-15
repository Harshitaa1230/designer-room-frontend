/// <reference types="node" />
import { join, dirname } from 'node:path'
import { writeFileSync, mkdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { paletteTokens } from '@/core/components/adapters/palette'
import { generateBuilderPreview } from './builderPreview'
import { createDefaultConfig, normalizePaletteConfig } from './usePaletteStore'
import { deriveBasesV1, SHADES } from '@dr/color-engine'

export const FRONTEND_PARITY_ARTIFACT = process.env.DESIGNERS_ROOM_PARITY_ARTIFACT ?? join(process.cwd(), '.test-output', 'designers-room-preview-parity.json')
const modes = ['analogous', 'complementary', 'triadic', 'split-complementary', 'tetradic', 'monochrome'] as const

function palettePreviewTokens(palette: ReturnType<typeof generateBuilderPreview>, config: ReturnType<typeof normalizePaletteConfig>, theme: 'light' | 'dark') {
  if (!config) throw new Error('Expected normalized preview config')
  const tokens = paletteTokens(palette, config, theme)
  const { 'color.onPrimary': presentationToken, ...paletteTokensOnly } = tokens
  return { tokens: paletteTokensOnly, presentationTokens: { onPrimary: presentationToken } }
}

describe('Builder preview parity artifact', () => {
  it('captures the actual Builder preview maps for light/dark and seeded saved scenarios', () => {
    const scenarios: Array<Record<string, unknown>> = []
    for (const harmonyMode of modes) {
      for (const engineVersion of [1, 2] as const) {
        const config = { ...createDefaultConfig(), engineVersion, extensions: { colorEngineVersion: engineVersion }, harmonyMode }
        const normalizedConfig = normalizePaletteConfig(config)
        if (!normalizedConfig) throw new Error(`Invalid preview parity config: ${harmonyMode} v${engineVersion}`)
        const palettes = Object.fromEntries((['light', 'dark'] as const).map((theme) => {
          const palette = generateBuilderPreview(config, theme)
          return [theme, palettePreviewTokens(palette, normalizedConfig, theme)]
        }))
        scenarios.push({ id: `${harmonyMode}-v${engineVersion}`, config, normalizedConfig, ...(engineVersion === 1 ? { sharedV1DerivedBases: deriveBasesV1(normalizedConfig) } : {}), engineVersion, harmonyMode, seed: 0, previewTokens: Object.fromEntries(Object.entries(palettes).map(([theme, data]) => [theme, data.tokens])), presentationTokens: Object.fromEntries(Object.entries(palettes).map(([theme, data]) => [theme, data.presentationTokens])) })
      }

      const globalOverrideConfig = {
        ...createDefaultConfig(),
        engineVersion: 2 as const,
        extensions: { colorEngineVersion: 2 },
        harmonyMode,
        overrides: {
          'primary.600': '#123456',
          'secondary.base': '#234567',
          'semantic.success.base': '#345678',
          'background.base': '#456789',
          'surface.base': '#56789a',
        },
      }
      const normalizedGlobalConfig = normalizePaletteConfig(globalOverrideConfig)
      if (!normalizedGlobalConfig) throw new Error(`Invalid global override parity config: ${harmonyMode}`)
      const globalPalettes = Object.fromEntries((['light', 'dark'] as const).map((theme) => [
        theme,
        palettePreviewTokens(generateBuilderPreview(normalizedGlobalConfig, theme), normalizedGlobalConfig, theme),
      ]))
      scenarios.push({
        id: `${harmonyMode}-v2-global-overrides`,
        config: globalOverrideConfig,
        normalizedConfig: normalizedGlobalConfig,
        engineVersion: 2,
        harmonyMode,
        seed: 0,
        previewTokens: Object.fromEntries(Object.entries(globalPalettes).map(([theme, data]) => [theme, data.tokens])),
        presentationTokens: Object.fromEntries(Object.entries(globalPalettes).map(([theme, data]) => [theme, data.presentationTokens])),
      })

      const themeOverrideConfig = {
        ...createDefaultConfig(),
        engineVersion: 2 as const,
        harmonyMode,
        extensions: {
          colorEngineVersion: 2,
          themeOverrides: {
            light: {
              'primary.600': '#123456',
              'secondary.base': '#234567',
              'semantic.warning.base': '#345678',
              'background.base': '#456789',
              'surface.base': '#56789a',
            },
            dark: {
              'primary.600': '#abcdef',
              'secondary.base': '#bcdefa',
              'semantic.warning.base': '#cdefab',
              'background.base': '#defabc',
              'surface.base': '#efabcd',
            },
          },
        },
      }
      const normalizedThemeConfig = normalizePaletteConfig(themeOverrideConfig)
      if (!normalizedThemeConfig) throw new Error(`Invalid theme override parity config: ${harmonyMode}`)
      const themePalettes = Object.fromEntries((['light', 'dark'] as const).map((theme) => [
        theme,
        palettePreviewTokens(generateBuilderPreview(normalizedThemeConfig, theme), normalizedThemeConfig, theme),
      ]))
      scenarios.push({
        id: `${harmonyMode}-v2-theme-overrides`,
        config: themeOverrideConfig,
        normalizedConfig: normalizedThemeConfig,
        engineVersion: 2,
        harmonyMode,
        seed: 0,
        previewTokens: Object.fromEntries(Object.entries(themePalettes).map(([theme, data]) => [theme, data.tokens])),
        presentationTokens: Object.fromEntries(Object.entries(themePalettes).map(([theme, data]) => [theme, data.presentationTokens])),
      })

      const combinedOverrideConfig = {
        ...createDefaultConfig(),
        engineVersion: 2 as const,
        harmonyMode,
        overrides: {
          'primary.base': '#123456',
          'semantic.success.base': '#234567',
          'background.base': '#345678',
          'surface.base': '#456789',
        },
        extensions: {
          colorEngineVersion: 2,
          themeOverrides: {
            light: {
              'primary.base': '#abcdef',
              'secondary.base': '#bcdefa',
              'accent.base': '#cdefab',
              'neutral.base': '#defabc',
              'semantic.success.base': '#efabcd',
              'semantic.warning.base': '#fabcde',
              'background.base': '#abcdee',
              'surface.base': '#bcdeef',
            },
            dark: {
              'primary.base': '#aabbcc',
              'secondary.base': '#bbccaa',
              'accent.base': '#ccaabb',
              'neutral.base': '#ddaacc',
              'semantic.success.base': '#eebbcc',
              'semantic.warning.base': '#ffccbb',
              'background.base': '#ccddee',
              'surface.base': '#ddeeff',
            },
          },
        },
      }
      const normalizedCombinedConfig = normalizePaletteConfig(combinedOverrideConfig)
      if (!normalizedCombinedConfig) throw new Error(`Invalid combined override parity config: ${harmonyMode}`)
      const combinedPalettes = Object.fromEntries((['light', 'dark'] as const).map((theme) => [
        theme,
        palettePreviewTokens(generateBuilderPreview(normalizedCombinedConfig, theme), normalizedCombinedConfig, theme),
      ]))
      scenarios.push({
        id: `${harmonyMode}-v2-combined-overrides`,
        config: combinedOverrideConfig,
        normalizedConfig: normalizedCombinedConfig,
        engineVersion: 2,
        harmonyMode,
        seed: 0,
        previewTokens: Object.fromEntries(Object.entries(combinedPalettes).map(([theme, data]) => [theme, data.tokens])),
        presentationTokens: Object.fromEntries(Object.entries(combinedPalettes).map(([theme, data]) => [theme, data.presentationTokens])),
      })

      const base = { ...createDefaultConfig(), engineVersion: 2 as const, harmonyMode, extensions: { colorEngineVersion: 2 } }
      const generated = Object.fromEntries((['light', 'dark'] as const).map((theme) => [theme, generateBuilderPreview(base, theme, 7)]))
      const themeOverrides = Object.fromEntries((['light', 'dark'] as const).map((theme) => {
        const palette = generated[theme]!
        const overrides: Record<string, string> = {}
        for (const role of ['primary', 'secondary', 'accent', 'neutral'] as const) {
          overrides[`${role}.base`] = palette[role][500]
          for (const shade of SHADES) overrides[`${role}.${shade}`] = palette[role][shade]
        }
        for (const [name, value] of Object.entries(palette.semantic)) overrides[`semantic.${name}.base`] = value
        overrides['background.base'] = palette.meta.background
        overrides['surface.base'] = palette.meta.surface
        return [theme, overrides]
      }))
      const savedConfig = { ...base, extensions: { colorEngineVersion: 2, themeOverrides } }
      const normalizedConfig = normalizePaletteConfig(base)
      if (!normalizedConfig) throw new Error(`Invalid seeded preview parity config: ${harmonyMode}`)
      const normalizedSavedConfig = normalizePaletteConfig(savedConfig)
      if (!normalizedSavedConfig) throw new Error(`Invalid materialized saved config: ${harmonyMode}`)
      const generatedTokens = Object.fromEntries((['light', 'dark'] as const).map((theme) => [theme, palettePreviewTokens(generated[theme]!, normalizedConfig, theme)]))
      const savedPreviewTokens = Object.fromEntries((['light', 'dark'] as const).map((theme) => [
        theme,
        palettePreviewTokens(generateBuilderPreview(normalizedSavedConfig, theme), normalizedSavedConfig, theme),
      ]))
      for (const theme of ['light', 'dark'] as const) {
        expect(savedPreviewTokens[theme]!.tokens, `${harmonyMode} saved ${theme} tokens reproduce seed 7`).toEqual(generatedTokens[theme]!.tokens)
      }
      scenarios.push({
        id: `${harmonyMode}-v2-seed7-materialized`,
        config: base,
        generationConfig: normalizedConfig,
        normalizedConfig: normalizedSavedConfig,
        engineVersion: 2,
        harmonyMode,
        seed: 7,
        savedConfig,
        generatedSeedTokens: Object.fromEntries(Object.entries(generatedTokens).map(([theme, data]) => [theme, data.tokens])),
        previewTokens: Object.fromEntries(Object.entries(savedPreviewTokens).map(([theme, data]) => [theme, data.tokens])),
        presentationTokens: Object.fromEntries(Object.entries(savedPreviewTokens).map(([theme, data]) => [theme, data.presentationTokens])),
      })
    }
    const v1OverrideConfig = {
      ...createDefaultConfig(),
      engineVersion: 1 as const,
      harmonyMode: 'analogous' as const,
      extensions: {
        colorEngineVersion: 1,
        themeOverrides: {
          light: { 'primary.700': '#123456', 'semantic.warning.base': '#234567' },
          dark: { 'primary.700': '#345678', 'semantic.warning.base': '#456789' },
        },
      },
      overrides: { 'primary.600': '#56789a', 'semantic.success.base': '#6789ab' },
    }
    const normalizedV1OverrideConfig = normalizePaletteConfig(v1OverrideConfig)
    if (!normalizedV1OverrideConfig) throw new Error('Invalid V1 override diagnostic config')
    const v1OverrideTokens = Object.fromEntries((['light', 'dark'] as const).map((theme) => {
      const palette = generateBuilderPreview(normalizedV1OverrideConfig, theme)
      return [theme, palettePreviewTokens(palette, normalizedV1OverrideConfig, theme)]
    }))
    scenarios.push({
      id: 'analogous-v1-override-probe',
      config: normalizedV1OverrideConfig,
      normalizedConfig: normalizedV1OverrideConfig,
      sharedV1DerivedBases: deriveBasesV1(normalizedV1OverrideConfig),
      engineVersion: 1,
      harmonyMode: 'analogous',
      seed: 0,
      previewTokens: Object.fromEntries(Object.entries(v1OverrideTokens).map(([theme, data]) => [theme, data.tokens])),
      presentationTokens: Object.fromEntries(Object.entries(v1OverrideTokens).map(([theme, data]) => [theme, data.presentationTokens])),
    })
    mkdirSync(dirname(FRONTEND_PARITY_ARTIFACT), { recursive: true })
    writeFileSync(FRONTEND_PARITY_ARTIFACT, `${JSON.stringify({ schemaVersion: 1, scenarios }, null, 2)}\n`)
    expect(scenarios).toHaveLength(37)
  })
})
