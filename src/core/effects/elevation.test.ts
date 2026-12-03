import { describe, expect, it } from 'vitest'
import { createDefaultEffectsConfig } from './defaults'
import { buildElevation } from './elevation'

describe('generated elevation', () => {
  it('grows blur and offset with each level', () => {
    const levels = buildElevation(createDefaultEffectsConfig().elevation)
    for (let index = 1; index < levels.length; index += 1) {
      expect(levels[index].layers[1].blur).toBeGreaterThan(levels[index - 1].layers[1].blur)
      expect(levels[index].layers[1].y).toBeGreaterThan(levels[index - 1].layers[1].y)
    }
  })
  it('keeps dark overlay alpha increasing', () => {
    const levels = buildElevation(createDefaultEffectsConfig().elevation)
    for (let index = 1; index < levels.length; index += 1) expect(levels[index].overlayAlpha).toBeGreaterThanOrEqual(levels[index - 1].overlayAlpha)
  })
})
