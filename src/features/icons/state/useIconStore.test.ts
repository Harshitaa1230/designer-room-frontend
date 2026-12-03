import { beforeEach, describe, expect, it } from 'vitest'
import { useIconStore } from './useIconStore'

describe('icon style history', () => {
  beforeEach(() => useIconStore.getState().reset())
  it('undoes and redoes style changes', () => {
    useIconStore.getState().updateStyle({ size: 32 })
    expect(useIconStore.getState().style.size).toBe(32)
    useIconStore.getState().undo()
    expect(useIconStore.getState().style.size).toBe(24)
    useIconStore.getState().redo()
    expect(useIconStore.getState().style.size).toBe(32)
  })
})
