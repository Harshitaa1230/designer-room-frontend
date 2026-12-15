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

function palettePreviewTokens(palette: ReturnType<typeof generateBuilderPreview>) {
  const tokens = paletteTokens(palette)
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
          return [theme, palettePreviewTokens(palette)]
        }))
        scenarios.push({ id: `${harmonyMode}-v${engineVersion}`, config, normalizedConfig, ...(engineVersion === 1 ? { sharedV1DerivedBases: deriveBasesV1(normalizedConfig) } : {}), engineVersion, harmonyMode, seed: 0, previewTokens: Object.fromEntries(Object.entries(palettes).map(([theme, data]) => [theme, data.tokens])), presentationTokens: Object.fromEntries(Object.entries(palettes).map(([theme, data]) => [theme, data.presentationTokens])) })
      }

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
      const previewTokens = Object.fromEntries((['light', 'dark'] as const).map((theme) => {
        const palette = generated[theme]!
        return [theme, palettePreviewTokens(palette)]
      }))
      scenarios.push({ id: `${harmonyMode}-v2-seed7-materialized`, config: base, normalizedConfig, engineVersion: 2, harmonyMode, seed: 7, savedConfig, previewTokens: Object.fromEntries(Object.entries(previewTokens).map(([theme, data]) => [theme, data.tokens])), presentationTokens: Object.fromEntries(Object.entries(previewTokens).map(([theme, data]) => [theme, data.presentationTokens])) })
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
      return [theme, palettePreviewTokens(palette)]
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
    expect(scenarios).toHaveLength(19)
  })
})
