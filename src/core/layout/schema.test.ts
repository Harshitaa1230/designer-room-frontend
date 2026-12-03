import { describe, expect, it } from 'vitest'
import { createDefaultLayoutConfig } from './defaults'
import { LayoutConfigSchema } from './schema'

describe('layout config schema', () => {
  it('parses the default sample configuration', () => {
    expect(LayoutConfigSchema.parse(createDefaultLayoutConfig()).version).toBe(1)
  })

  it('rejects unsorted breakpoints and excessive spacing steps', () => {
    const config = createDefaultLayoutConfig()
    expect(LayoutConfigSchema.safeParse({ ...config, breakpoints: [...config.breakpoints].reverse() }).success).toBe(false)
    expect(LayoutConfigSchema.safeParse({ ...config, spacing: { ...config.spacing, steps: 25 } }).success).toBe(false)
  })
})
