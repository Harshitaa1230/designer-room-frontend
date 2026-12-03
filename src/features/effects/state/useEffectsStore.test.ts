import { beforeEach, describe, expect, it } from 'vitest'
import { useEffectsStore } from './useEffectsStore'

describe('effects store history', () => {
  beforeEach(() => useEffectsStore.getState().reset())
  it('undoes and redoes effect config changes', () => {
    useEffectsStore.getState().updateConfig((config) => ({ ...config, radius: { ...config.radius, tokens: [{ name: 'radius-md', px: 16 }] } }))
    expect(useEffectsStore.getState().config.radius.tokens.find((token) => token.name === 'radius-md')?.px).toBe(16)
    useEffectsStore.getState().undo()
    expect(useEffectsStore.getState().config.radius.tokens.find((token) => token.name === 'radius-md')?.px).toBe(8)
    useEffectsStore.getState().redo()
    expect(useEffectsStore.getState().config.radius.tokens.find((token) => token.name === 'radius-md')?.px).toBe(16)
  })
})
