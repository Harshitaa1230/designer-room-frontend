import { beforeEach, describe, expect, it } from 'vitest'
import { useComponentStore } from './useComponentStore'

describe('component spec history', () => {
  beforeEach(() => useComponentStore.getState().reset())
  it('restores the selected spec with undo and redo', () => {
    useComponentStore.getState().updateSpec((spec) => ({ ...spec, name: 'Test action' }))
    expect(useComponentStore.getState().spec.name).toBe('Test action')
    useComponentStore.getState().undo()
    expect(useComponentStore.getState().spec.name).toBe('Primary Button')
    useComponentStore.getState().redo()
    expect(useComponentStore.getState().spec.name).toBe('Test action')
  })
})
