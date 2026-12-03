import { describe, expect, it } from 'vitest'
import { createDefaultEffectsConfig } from './defaults'
import { EffectsConfigSchema } from './schema'

describe('effects schema', () => {
  it('parses the sample configuration', () => {
    expect(EffectsConfigSchema.parse(createDefaultEffectsConfig()).version).toBe(1)
  })
  it('rejects excessive shadow layers and invalid alpha', () => {
    const config = createDefaultEffectsConfig()
    const many = Array.from({ length: 9 }, () => config.shadows[0].layers[0])
    expect(EffectsConfigSchema.safeParse({ ...config, shadows: [{ ...config.shadows[0], layers: many }] }).success).toBe(false)
    expect(EffectsConfigSchema.safeParse({ ...config, shadows: [{ ...config.shadows[0], layers: [{ ...config.shadows[0].layers[0], alpha: 2 }] }] }).success).toBe(false)
  })
})
