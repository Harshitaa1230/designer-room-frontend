import { generatePalette, normalizeColor, resolveEngineVersion, type PaletteConfig, type PaletteMode } from '@dr/color-engine'

const OVERRIDE_KEY = /^(?:(?:primary|secondary|accent|neutral)\.(?:base|50|100|200|300|400|500|600|700|800|900|950)|semantic\.(?:success|warning|error|info)\.base|background\.base|surface\.base)$/

function themeOverrides(config: PaletteConfig, mode: PaletteMode): Record<string, string> {
  const raw = config.extensions?.['themeOverrides']
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}
  const perTheme = (raw as Record<string, unknown>)[mode]
  if (!perTheme || typeof perTheme !== 'object' || Array.isArray(perTheme)) return {}
  return Object.fromEntries(Object.entries(perTheme).flatMap(([key, value]) => {
    const color = normalizeColor(value)
    return OVERRIDE_KEY.test(key) && color ? [[key, color]] : []
  }))
}

/** The palette generation function used by the Craftroom Builder preview. */
export function generateBuilderPreview(config: PaletteConfig, mode: PaletteMode = 'light', seed = 0) {
  if (resolveEngineVersion(config) !== 2) return generatePalette(config, seed, mode)

  const extensionOverrides = themeOverrides(config, mode)
  const overrides = { ...extensionOverrides, ...config.overrides }
  const generationOverrides = { ...overrides }
  for (const role of ['primary', 'secondary', 'accent', 'neutral'] as const) {
    delete generationOverrides[`${role}.base`]
  }
  // Theme overrides are applied below as aliases. Keep them out of the engine
  // input so versions that understand themeOverrides do not apply them twice.
  const extensions = { ...config.extensions }
  delete extensions['themeOverrides']
  const palette = generatePalette({ ...config, extensions, overrides: generationOverrides }, seed, mode)
  return {
    ...palette,
    meta: {
      ...palette.meta,
      background: normalizeColor(overrides['background.base']) ?? palette.meta.background,
      surface: normalizeColor(overrides['surface.base']) ?? palette.meta.surface,
    },
  }
}
