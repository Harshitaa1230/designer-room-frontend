import { beforeEach, describe, expect, it } from 'vitest'
import { deriveBasesV2, generatePalette, isRoleLocked } from '@dr/color-engine'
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

  it('regenerates the automatic palette from the primary color and the chosen harmony', () => {
    const store = usePaletteStore.getState()
    store.setBaseColor('primary', '#ff6a00')
    store.setBaseColor('secondary', '#0ea5e9')
    store.setOverrideForKey('accent.500', '#123456')
    store.toggleLock('neutral')

    usePaletteStore.getState().setAutomaticHarmonyMode('triadic')

    const config = usePaletteStore.getState().config
    const palette = generatePalette(config)
    const expected = generatePalette({
      ...createDefaultConfig(),
      baseColors: { primary: '#ff6a00', secondary: null, accent: null },
      harmonyMode: 'triadic',
    })

    expect(config.harmonyMode).toBe('triadic')
    expect(config.baseColors).toEqual({ primary: '#ff6a00', secondary: null, accent: null })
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

  it('preserves auxiliary scalar overrides for V2 and filters them from V1 configs', () => {
    const base = createDefaultConfig()
    const v2 = normalizePaletteConfig({
      ...base,
      overrides: { 'background.base': '#123456', 'surface.base': '#234567' },
    })
    expect(v2?.overrides).toEqual({ 'background.base': '#123456', 'surface.base': '#234567' })

    const v1 = normalizePaletteConfig({
      ...base,
      engineVersion: 1,
      extensions: { colorEngineVersion: 1 },
      overrides: { 'background.base': '#123456', 'surface.base': '#234567' },
    })
    expect(v1?.overrides).toEqual({})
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

  it('persists the regeneration sequence and canonical output through a save/reload cycle', () => {
    usePaletteStore.getState().setBaseColor('primary', '#ff6a00')
    usePaletteStore.getState().toggleLock('primary')
    usePaletteStore.getState().setOverrideForKey('accent.500', '#123456')
    usePaletteStore.getState().regenerate()

    const savedConfig = usePaletteStore.getState().config
    const savedTokens = generatePalette(savedConfig)
    expect(savedConfig.extensions?.generationSeed).toBe(1)
    expect(savedConfig.overrides['accent.500']).toBe('#123456')

    usePaletteStore.getState().loadSystem({
      id: 'round-trip',
      name: 'Round trip',
      config: savedConfig,
      visibility: 'private',
      slug: 'round-trip',
      forkedFromId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    expect(usePaletteStore.getState().regenerationSeed).toBe(1)
    expect(generatePalette(usePaletteStore.getState().config)).toEqual(savedTokens)
    usePaletteStore.getState().regenerate()
    expect(usePaletteStore.getState().config.extensions?.generationSeed).toBe(2)
    expect(usePaletteStore.getState().config.locks).toContain('primary')
    expect(usePaletteStore.getState().config.overrides['accent.500']).toBe('#123456')
  })

  it('drops malformed persisted generation seeds without rejecting otherwise valid palettes', () => {
    const normalized = normalizePaletteConfig({
      ...createDefaultConfig(),
      extensions: { generationSeed: 'bad-seed', colorEngineVersion: 2 },
    })
    expect(normalized?.extensions).toEqual({ colorEngineVersion: 2 })
  })

  it('defaults new palettes to v2 and preserves legacy unversioned palettes as v1', () => {
    expect(usePaletteStore.getState().config.engineVersion).toBe(2)
    expect(createDefaultConfig().engineVersion).toBe(2)

    const unversioned = createDefaultConfig()
    delete unversioned.engineVersion
    const normalized = normalizePaletteConfig(unversioned)
    expect(normalized?.engineVersion).toBe(1)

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
    expect(usePaletteStore.getState().config.engineVersion).toBe(1)
    expect(generatePalette(usePaletteStore.getState().config).engineVersion).toBe(1)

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

  it('rejects invalid or conflicting engine-version metadata', () => {
    const base = createDefaultConfig()
    expect(normalizePaletteConfig({ ...base, engineVersion: 1, extensions: { colorEngineVersion: 2 } })).toBeNull()
    expect(normalizePaletteConfig({ ...base, engineVersion: 3 } as never)).toBeNull()
    expect(normalizePaletteConfig({ ...base, engineVersion: undefined, extensions: { colorEngineVersion: 0 } })).toBeNull()
    expect(normalizePaletteConfig({ ...base, engineVersion: undefined, extensions: { colorEngineVersion: 1 } })?.engineVersion).toBe(1)
    expect(normalizePaletteConfig({ ...base, engineVersion: undefined, extensions: { colorEngineVersion: 2 } })?.engineVersion).toBe(2)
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

  it('preserves an explicitly selected role base when the harmony mode changes', () => {
    usePaletteStore.getState().setBaseColor('secondary', '#0ea5e9')
    usePaletteStore.getState().setHarmonyMode('tetradic')

    const config = usePaletteStore.getState().config
    expect(config.harmonyMode).toBe('tetradic')
    expect(config.baseColors).toEqual({
      primary: createDefaultConfig().baseColors.primary,
      secondary: '#0ea5e9',
      accent: null,
    })

    const bases = deriveBasesV2(config, 0)
    const reseeded = deriveBasesV2(config, 3)
    expect(bases.secondary).toBe('#0ea5e9')
    expect(reseeded.secondary).toBe('#0ea5e9')
    expect(reseeded.accent).not.toBe(bases.accent)
  })

  it('derives the unselected secondary or accent when only the other base is explicit', () => {
    usePaletteStore.getState().setBaseColor('secondary', '#0ea5e9')
    usePaletteStore.getState().setHarmonyMode('split-complementary')

    const config = usePaletteStore.getState().config
    const bases = deriveBasesV2(config)
    expect(bases.secondary).toBe('#0ea5e9')
    expect(config.baseColors.accent).toBeNull()
    expect(bases.accent).not.toBe('#0ea5e9')
  })

  it.each(['analogous', 'complementary', 'triadic', 'split-complementary', 'tetradic', 'monochrome'] as const)(
    'loads a saved %s palette without changing its mode',
    (mode) => {
      usePaletteStore.getState().loadSystem({
        id: `saved-${mode}`,
        name: `Saved ${mode}`,
        config: { ...createDefaultConfig(), harmonyMode: mode },
        visibility: 'private',
        slug: `saved-${mode}`,
        forkedFromId: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })

      const restored = usePaletteStore.getState().config
      expect(restored.harmonyMode).toBe(mode)
      expect(generatePalette(restored)).toEqual(generatePalette({ ...createDefaultConfig(), harmonyMode: mode }))
    },
  )

  it.each([undefined, 'rainbow'])('rejects a persisted palette with invalid harmony mode %s', (harmonyMode) => {
    const config = { ...createDefaultConfig(), harmonyMode } as never
    expect(normalizePaletteConfig(config)).toBeNull()
  })

  it('does not replace the current config when a loaded system has an invalid harmony mode', () => {
    const before = usePaletteStore.getState().config
    usePaletteStore.getState().loadSystem({
      id: 'invalid-harmony',
      name: 'Invalid harmony',
      config: { ...createDefaultConfig(), harmonyMode: 'rainbow' } as never,
      visibility: 'private',
      slug: 'invalid-harmony',
      forkedFromId: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })

    expect(usePaletteStore.getState().config).toEqual(before)
    expect(usePaletteStore.getState().errorMessage).toMatch(/unsupported or missing harmony mode/i)
  })
})
