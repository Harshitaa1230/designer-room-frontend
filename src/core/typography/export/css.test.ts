import { describe, expect, it } from 'vitest'
import { createDefaultTypographyConfig } from '../defaults'
import { typographyCss } from './css'
import { typographyTailwind } from './tailwind'
import { typographyTokens } from './tokens'

describe('typography exporters', () => {
  it('includes font, size, and role variables in CSS', () => {
    const css = typographyCss(createDefaultTypographyConfig())
    expect(css).toContain('--font-heading:')
    expect(css).toContain('--text-0: 1rem')
    expect(css).toContain('.body {')
  })

  it('emits Tailwind theme values and valid token JSON', () => {
    const config = createDefaultTypographyConfig()
    expect(typographyTailwind(config)).toContain('fontFamily:')
    expect(JSON.parse(typographyTokens(config))).toHaveProperty('typography.body')
  })
})
