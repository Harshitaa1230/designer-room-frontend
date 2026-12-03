import { describe, expect, it } from 'vitest'
import { toBoxShadow } from './shadow'

describe('shadow exporter', () => {
  it('keeps shadow layers in input order', () => {
    expect(toBoxShadow([
      { x: 0, y: 2, blur: 6, spread: 0, color: '#111111', alpha: 0.2, inset: false },
      { x: 0, y: 8, blur: 20, spread: -2, color: '#000000', alpha: 0.1, inset: true },
    ])).toBe('0px 2px 6px 0px rgb(17 17 17 / 20%), inset 0px 8px 20px -2px rgb(0 0 0 / 10%)')
  })
})
