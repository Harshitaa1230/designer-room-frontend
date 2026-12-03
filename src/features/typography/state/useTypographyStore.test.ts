import { beforeEach, describe, expect, it } from 'vitest'
import { useTypographyStore } from './useTypographyStore'

describe('typography editor history', () => {
  beforeEach(() => useTypographyStore.getState().reset())

  it('undoes and redoes configuration edits', () => {
    const store = useTypographyStore.getState()
    store.updateConfig((config) => ({ ...config, scale: { ...config.scale, base: 18 } }))
    expect(useTypographyStore.getState().config.scale.base).toBe(18)
    useTypographyStore.getState().undo()
    expect(useTypographyStore.getState().config.scale.base).toBe(16)
    useTypographyStore.getState().redo()
    expect(useTypographyStore.getState().config.scale.base).toBe(18)
  })
})
