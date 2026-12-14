import { beforeEach, describe, expect, it } from 'vitest'
import { generatePalette, isRoleLocked } from '@dr/color-engine'
import {
  createDefaultConfig,
  normalizePaletteConfig,
  usePaletteStore,
} from '@/features/design-system/state/usePaletteStore'

describe('usePaletteStore', () => {
  beforeEach(() => {
    usePaletteStore.getState().resetToNew()
  })

  it('undoes and redoes config snapshots', () => {
    const store = usePaletteStore.getState()
    store.setHarmonyMode('triadic')
    store.setBaseColor('primary', '#ff0000')
    store.toggleLock('primary')

    expect(usePaletteStore.getState().config.harmonyMode).toBe('triadic')
    expect(usePaletteStore.getState().config.baseColors.primary).toBe('#ff0000')
    expect(isRoleLocked(usePaletteStore.getState().config, 'primary')).toBe(true)

    usePaletteStore.getState().undo()
    expect(isRoleLocked(usePaletteStore.getState().config, 'primary')).toBe(false)

    usePaletteStore.getState().redo()
    expect(isRoleLocked(usePaletteStore.getState().config, 'primary')).toBe(true)
  })

  it('regenerates the full automatic palette from a new base color', () => {
    const store = usePaletteStore.getState()
    store.setBaseColor('primary', '#ff6a00')
    store.setOverrideForKey('accent.500', '#123456')
    store.toggleLock('neutral')

    usePaletteStore.getState().setAutomaticBaseColor('#e11d48')

    const config = usePaletteStore.getState().config
    const palette = generatePalette(config)
    const expected = generatePalette({
      ...createDefaultConfig(),
      baseColors: { primary: '#e11d48', secondary: null, accent: null },
    })

    expect(config.baseColors).toEqual({ primary: '#e11d48', secondary: null, accent: null })
    expect(config.overrides).toEqual({})
    expect(config.locks).toEqual([])
    expect(palette).toEqual(expected)
  })

  it('does not mark a role edited just because it is locked', () => {
    const store = usePaletteStore.getState()
    store.toggleLock('neutral')

    expect(isRoleLocked(usePaletteStore.getState().config, 'neutral')).toBe(true)
    expect(Object.keys(usePaletteStore.getState().config.overrides)).toHaveLength(0)
  })

  it('keeps locked colors when regenerating unlocked colors', () => {
    const store = usePaletteStore.getState()
    store.setBaseColor('primary', '#ff6a00')
    store.toggleLock('primary')
    const before = generatePalette(usePaletteStore.getState().config)

    usePaletteStore.getState().regenerate()
    const after = generatePalette(usePaletteStore.getState().config)

    expect(after.primary).toEqual(before.primary)
    expect(after.accent[600]).not.toBe(before.accent[600])
  })

  it('defaults new and unversioned palettes to v2 while retaining explicit v1', () => {
    expect(usePaletteStore.getState().config.engineVersion).toBe(2)

    const unversioned = createDefaultConfig()
    delete unversioned.engineVersion
    const normalized = normalizePaletteConfig(unversioned)
    expect(normalized?.engineVersion).toBe(2)

    usePaletteStore.getState().loadSystem({
      id: 'unversioned',
      name: 'Unversioned',
      config: unversioned as never,
      visibility: 'private',
      slug: 'unversioned',
      forkedFromId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    expect(usePaletteStore.getState().config.engineVersion).toBe(2)

    const explicitV1 = { ...unversioned, engineVersion: 1 as const }
    usePaletteStore.getState().loadSystem({
      id: 'legacy',
      name: 'Legacy',
      config: explicitV1 as never,
      visibility: 'private',
      slug: 'legacy',
      forkedFromId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    expect(usePaletteStore.getState().config.engineVersion).toBe(1)

    usePaletteStore.getState().upgradeToV2()
    expect(usePaletteStore.getState().config.engineVersion).toBe(2)
    expect(generatePalette(usePaletteStore.getState().config).engineVersion).toBe(2)
  })

  it('normalizes imported configs to the documented shape', () => {
    const imported = {
      ...createDefaultConfig(),
      overrides: { 'primary.600': '#123456', 'typography.size': '16px' },
      locks: ['primary', 'unknown'],
      neutralTint: 'invalid',
    }

    usePaletteStore.getState().loadSystem({
      id: 'id',
      name: 'Imported',
      config: imported as never,
      visibility: 'private',
      slug: 'imported',
      forkedFromId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    const config = usePaletteStore.getState().config
    expect(config.overrides).toEqual({ 'primary.600': '#123456' })
    expect(config.locks).toEqual(['primary'])
    expect(config.neutralTint).toBe('warm')
  })

  it.each([
    'analogous',
    'complementary',
    'triadic',
    'split-complementary',
    'tetradic',
    'monochrome',
  ] as const)('setHarmonyMode(%s) persists the mode and generates valid hex shades', (mode) => {
    usePaletteStore.getState().setHarmonyMode(mode)

    const config = usePaletteStore.getState().config
    expect(config.harmonyMode).toBe(mode)

    const palette = generatePalette(config)
    for (const shade of [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const) {
      expect(palette.primary[shade]).toMatch(/^#[0-9a-f]{6}$/i)
      expect(palette.secondary[shade]).toMatch(/^#[0-9a-f]{6}$/i)
      expect(palette.accent[shade]).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })

  it('harmony mode survives a normalizePaletteConfig round-trip for all six modes', () => {
    for (const mode of ['analogous', 'complementary', 'triadic', 'split-complementary', 'tetradic', 'monochrome'] as const) {
      const config = { ...createDefaultConfig(), harmonyMode: mode }
      const normalized = normalizePaletteConfig(config)
      expect(normalized?.harmonyMode, mode).toBe(mode)
    }
  })
})
