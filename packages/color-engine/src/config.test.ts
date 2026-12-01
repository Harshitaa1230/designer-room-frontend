import { describe, expect, it } from 'vitest'
import { parseConfig, validateConfig } from './config'

const frontendConfig = {
  schemaVersion: 1,
  engineVersion: 2,
  baseColors: { primary: '#F97316', secondary: null, accent: null },
  harmonyMode: 'analogous',
  overrides: { 'semantic.success.base': '#16a34a' },
  locks: ['semantic', 'semantic.success'],
  themeModes: { light: true, dark: true },
  neutralTint: 'warm',
  extensions: { colorEngineVersion: 2 },
}

describe('shared config schema', () => {
  it('accepts frontend v2 configs and normalizes hex values', () => {
    const result = validateConfig(frontendConfig)
    expect(result.valid).toBe(true)
    expect(parseConfig(frontendConfig).baseColors.primary).toBe('#f97316')
  })

  it('continues to accept legacy role config during the compatibility window', () => {
    const legacyConfig = Object.fromEntries(
      Object.entries(frontendConfig).filter(([key]) => key !== 'engineVersion' && key !== 'extensions'),
    )
    expect(
      validateConfig({
        ...legacyConfig,
        overrides: { 'success.base': '#16a34a' },
        locks: ['success'],
      }).valid,
    ).toBe(true)
  })
})
