import { describe, expect, it } from 'vitest'
import { createDefaultEffectsConfig } from './defaults'
import { toGlassCSS } from './glass'

describe('glass fallback', () => {
  it('includes a solid fallback, prefixed backdrop filter, and reduced transparency rule', () => {
    const css = toGlassCSS(createDefaultEffectsConfig().glass[0])
    expect(css).toContain('@supports (backdrop-filter: blur(1px))')
    expect(css).toContain('-webkit-backdrop-filter')
    expect(css).toContain('prefers-reduced-transparency')
  })
})
