import { beforeEach, describe, expect, it } from 'vitest'
import { useLayoutStore } from './useLayoutStore'

describe('layout store history', () => {
  beforeEach(() => useLayoutStore.getState().reset())
  it('undoes and redoes spacing edits', () => {
    useLayoutStore.getState().updateConfig((config) => ({ ...config, spacing: { ...config.spacing, base: 8 } }))
    expect(useLayoutStore.getState().config.spacing.base).toBe(8)
    useLayoutStore.getState().undo()
    expect(useLayoutStore.getState().config.spacing.base).toBe(4)
    useLayoutStore.getState().redo()
    expect(useLayoutStore.getState().config.spacing.base).toBe(8)
  })
})
