import { describe, expect, it } from 'vitest'
import { paginate } from './pagination'

describe('paginate', () => {
  it('handles first and last page boundaries', () => {
    expect(paginate(100, 1, 10)).toEqual([1, 2, 'ellipsis', 10])
    expect(paginate(100, 10, 10)).toEqual([1, 'ellipsis', 9, 10])
  })
  it('shows the sibling window', () => { expect(paginate(100, 5, 10, 1)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]) })
})
