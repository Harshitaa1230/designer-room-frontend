import { describe, expect, it } from 'vitest'
import golden from './v1.golden.json'
import { generatePalette } from './index'
import { generatePaletteV1 } from './v1'
import type { PaletteConfig } from './types'

describe('v1 golden snapshots', () => {
  it('keeps 50 frozen palettes byte-for-byte', () => {
    expect(golden.version).toBe(1)
    expect(golden.count).toBe(50)
    expect(Object.keys(golden.snapshots)).toHaveLength(50)

    for (const [primary, snapshot] of Object.entries(golden.snapshots)) {
      const config: PaletteConfig = {
        schemaVersion: 1,
        engineVersion: 1,
        baseColors: { primary, secondary: null, accent: null },
        harmonyMode: 'analogous',
        overrides: {},
        locks: [],
        themeModes: { light: true, dark: true },
        neutralTint: 'warm',
      }
      expect(generatePaletteV1(config)).toEqual(snapshot)
    }
  })

  it('dispatches explicitly versioned v1 configs to v1', () => {
    const config: PaletteConfig = {
      schemaVersion: 1,
      engineVersion: 1,
      baseColors: { primary: '#ff6a00', secondary: null, accent: null },
      harmonyMode: 'analogous',
      overrides: {},
      locks: [],
      themeModes: { light: true, dark: true },
      neutralTint: 'warm',
    }
    expect(generatePalette(config).engineVersion).toBe(1)
  })
})
