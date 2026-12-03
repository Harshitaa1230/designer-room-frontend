import { describe, expect, it } from 'vitest'
import { createDefaultEffectsConfig } from '../defaults'
import { effectsCss } from './css'
import { effectsTokens } from './tokens'

describe('effect exporters', () => {
  it('emits radius, shadow, glass and opacity variables', () => {
    const css = effectsCss(createDefaultEffectsConfig())
    expect(css).toContain('--radius-md: 8px')
    expect(css).toContain('--shadow-md:')
    expect(css).toContain('@supports (backdrop-filter: blur(1px))')
    expect(css).toContain('--opacity-4: 0.5')
  })
  it('exports parseable token JSON', () => {
    expect(JSON.parse(effectsTokens(createDefaultEffectsConfig()))).toHaveProperty('shadow.md')
  })
})
