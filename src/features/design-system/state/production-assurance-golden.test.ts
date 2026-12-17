import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { PaletteConfig } from '@dr/color-engine'
import golden from './fixtures/production-assurance.golden.json'
import { paletteTokens } from '@/core/components/adapters/palette'
import { generateBuilderPreview } from './builderPreview'
import { normalizePaletteConfig } from './usePaletteStore'

const fixtureSha256 = 'efc0849a3dc05d9aaa4a4aa0aa3ca2694013c7c8d1896232825db28af3513b51'

type GoldenCase = {
  id: string
  config: PaletteConfig
  materializedConfig?: PaletteConfig
  seed: number
  expected: Record<'light' | 'dark', Record<string, string>>
}

function canonicalPreview(config: PaletteConfig, mode: 'light' | 'dark') {
  const normalized = normalizePaletteConfig(config)
  if (!normalized) throw new Error('Golden contract contains an invalid preview configuration')
  const palette = generateBuilderPreview(normalized, mode)
  const source = paletteTokens(palette, normalized, mode)
  const tokens: Record<string, string> = {}
  for (const role of ['primary', 'secondary', 'accent', 'neutral'] as const) {
    tokens[`roles.${role}.base`] = source[`color.${role}.base`]!
    for (const shade of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]) {
      tokens[`roles.${role}.${shade}`] = source[`color.${role}.${shade}`]!
    }
  }
  for (const name of ['success', 'warning', 'error', 'info'] as const) tokens[`semantic.${name}`] = source[`color.semantic.${name}`]!
  tokens['tokens.background'] = source['color.background']!
  tokens['tokens.surface'] = source['color.surface']!
  return tokens
}

describe('frontend preview against the production assurance fixture v1', () => {
  it('keeps its versioned fixture copy byte-identical to the engine artifact', () => {
    const raw = readFileSync(resolve(process.cwd(), 'src/features/design-system/state/fixtures/production-assurance.golden.json'))
    expect(createHash('sha256').update(raw).digest('hex')).toBe(fixtureSha256)
    expect(golden.schemaVersion).toBe(1)
  })

  it('maps canonical V2 light/dark tokens without missing or extra paths', () => {
    const cases = (golden as { cases: GoldenCase[] }).cases
    const checkable = cases.filter((scenario) => {
      const config = scenario.materializedConfig ?? scenario.config
      const version = config.engineVersion ?? config.extensions?.['colorEngineVersion']
      return version === 2 && (scenario.seed === 0 || scenario.materializedConfig !== undefined)
    })
    expect(checkable.length).toBeGreaterThan(0)
    for (const scenario of checkable) {
      const config = scenario.materializedConfig ?? scenario.config
      for (const mode of ['light', 'dark'] as const) {
        expect(canonicalPreview(config, mode), `${scenario.id} ${mode}`).toEqual(scenario.expected[mode])
      }
    }
  })
})
