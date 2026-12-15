import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { writeFileSync, mkdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { paletteTokens } from '@/core/components/adapters/palette'
import { generateBuilderPreview } from './builderPreview'
import { createDefaultConfig } from './usePaletteStore'

const ARTIFACT = join(tmpdir(), 'designers-room-preview-parity.json')
const modes = ['analogous', 'complementary', 'triadic', 'split-complementary', 'tetradic', 'monochrome'] as const

describe('Builder preview parity artifact', () => {
  it('captures the actual Builder preview maps for light/dark and seeded saved scenarios', () => {
    const scenarios: Array<Record<string, unknown>> = []
    for (const harmonyMode of modes) {
      for (const engineVersion of [1, 2] as const) {
        const config = { ...createDefaultConfig(), engineVersion, extensions: { colorEngineVersion: engineVersion }, harmonyMode }
        const palettes = Object.fromEntries((['light', 'dark'] as const).map((theme) => {
          const palette = generateBuilderPreview(config, theme)
          const semantic = Object.fromEntries(Object.entries(palette.semantic).map(([name, value]) => [name, { base: value }]))
          const tokens = paletteTokens({ ...palette, semantic })
          for (const role of ['primary', 'secondary', 'accent', 'neutral'] as const) tokens[`color.${role}.base`] = palette[role][500]
          return [theme, tokens]
        }))
        scenarios.push({ id: `${harmonyMode}-v${engineVersion}`, config, engineVersion, harmonyMode, seed: 0, previewTokens: palettes })
      }

      const base = { ...createDefaultConfig(), harmonyMode }
      const generated = Object.fromEntries((['light', 'dark'] as const).map((theme) => [theme, generateBuilderPreview(base, theme, 7)]))
      const themeOverrides = Object.fromEntries((['light', 'dark'] as const).map((theme) => {
        const palette = generated[theme]!
        const overrides: Record<string, string> = {}
        for (const role of ['primary', 'secondary', 'accent', 'neutral'] as const) {
          for (const shade of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]) overrides[`${role}.${shade}`] = palette[role][shade]
        }
        for (const [name, value] of Object.entries(palette.semantic)) overrides[`semantic.${name}.base`] = value
        return [theme, overrides]
      }))
      const savedConfig = { ...base, extensions: { colorEngineVersion: 2, themeOverrides } }
      const previewTokens = Object.fromEntries((['light', 'dark'] as const).map((theme) => {
        const palette = generated[theme]!
        const semantic = Object.fromEntries(Object.entries(palette.semantic).map(([name, value]) => [name, { base: value }]))
        const tokens = paletteTokens({ ...palette, semantic })
        for (const role of ['primary', 'secondary', 'accent', 'neutral'] as const) tokens[`color.${role}.base`] = palette[role][500]
        return [theme, tokens]
      }))
      scenarios.push({ id: `${harmonyMode}-v2-seed7-materialized`, config: base, engineVersion: 2, harmonyMode, seed: 7, savedConfig, previewTokens })
    }
    mkdirSync(tmpdir(), { recursive: true })
    writeFileSync(ARTIFACT, `${JSON.stringify({ schemaVersion: 1, scenarios }, null, 2)}\n`)
    expect(scenarios).toHaveLength(18)
  })
})
