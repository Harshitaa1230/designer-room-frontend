import { describe, expect, it } from 'vitest'
import { buildScale } from './scale'

describe('buildScale', () => {
  it('returns increasing sizes around the base size', () => {
    const scale = buildScale({ base: 16, ratio: 1.25, stepsUp: 2, stepsDown: 2 })
    expect(scale.map(({ px }) => px)).toEqual([10.24, 12.8, 16, 20, 25])
  })

  it('rejects a ratio that cannot produce a readable scale', () => {
    expect(() => buildScale({ base: 16, ratio: 1, stepsUp: 2, stepsDown: 2 })).toThrow(RangeError)
  })
})
