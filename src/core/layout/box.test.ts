import { describe, expect, it } from 'vitest'
import { detectCollapse, toLogical, toShorthand } from './box'

describe('box model helpers', () => {
  it('collapses shorthand values', () => {
    expect(toShorthand([8, 8, 8, 8])).toBe('8px')
    expect(toShorthand([8, 12, 8, 12])).toBe('8px 12px')
    expect(toShorthand([8, 12, 16, 12])).toBe('8px 12px 16px')
  })
  it('emits logical properties and detects vertical margin collapse', () => {
    expect(toLogical('padding', [1, 2, 3, 4])).toContain('padding-block: 1px 3px;')
    expect(detectCollapse([0, 0, 16, 0], [12, 0, 0, 0])).toBe(true)
  })
})
