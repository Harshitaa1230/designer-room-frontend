/// <reference types="node" />
import { join, dirname } from 'node:path'
import { writeFileSync, mkdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { paletteTokens } from '@/core/components/adapters/palette'
import { generateBuilderPreview } from './builderPreview'
import { createDefaultConfig } from './usePaletteStore'
import { SHADES } from '@dr/color-engine'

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
        const palettes = Object.fromEntries((['light', 'dark'] as const).map((theme) => {
          const palette = generateBuilderPreview(config, theme)
          return [theme, palettePreviewTokens(palette)]
        }))
        scenarios.push({ id: `${harmonyMode}-v${engineVersion}`, config, engineVersion, harmonyMode, seed: 0, previewTokens: Object.fromEntries(Object.entries(palettes).map(([theme, data]) => [theme, data.tokens])), presentationTokens: Object.fromEntries(Object.entries(palettes).map(([theme, data]) => [theme, data.presentationTokens])) })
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
        return [theme, overrides]
      }))
      const savedConfig = { ...base, extensions: { colorEngineVersion: 2, themeOverrides } }
      const previewTokens = Object.fromEntries((['light', 'dark'] as const).map((theme) => {
        const palette = generated[theme]!
        return [theme, palettePreviewTokens(palette)]
      }))
      scenarios.push({ id: `${harmonyMode}-v2-seed7-materialized`, config: base, engineVersion: 2, harmonyMode, seed: 7, savedConfig, previewTokens: Object.fromEntries(Object.entries(previewTokens).map(([theme, data]) => [theme, data.tokens])), presentationTokens: Object.fromEntries(Object.entries(previewTokens).map(([theme, data]) => [theme, data.presentationTokens])) })
    }
    mkdirSync(dirname(FRONTEND_PARITY_ARTIFACT), { recursive: true })
    writeFileSync(FRONTEND_PARITY_ARTIFACT, `${JSON.stringify({ schemaVersion: 1, scenarios }, null, 2)}\n`)
    expect(scenarios).toHaveLength(18)
  })
})
