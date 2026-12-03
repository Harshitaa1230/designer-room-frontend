import { describe, expect, it } from 'vitest'
import { checkComponentA11y, contrastRatio } from './a11y'
import { createDefaultComponentSpec } from './defaults'

describe('component accessibility checks', () => {
  it('reports low text contrast, small targets, and missing focus treatment', () => {
    const spec = createDefaultComponentSpec()
    spec.a11y.minTarget = 32
    spec.styles.root.base.fg = '#AAAAAA'
    spec.styles.root.base.bg = '#FFFFFF'
    spec.styles.root.states['focus-visible'] = {}
    const issues = checkComponentA11y(spec)
    expect(issues.some((issue) => issue.message.includes('contrast'))).toBe(true)
    expect(issues.some((issue) => issue.message.includes('44px'))).toBe(true)
    expect(issues.some((issue) => issue.message.includes('focus indicator'))).toBe(true)
  })
  it('calculates the contrast ratio for hexadecimal colors', () => { expect(contrastRatio('#000000', '#FFFFFF')).toBe(21) })
})
