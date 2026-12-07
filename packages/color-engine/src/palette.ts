import type { EngineVersion, GeneratedPalette, PaletteConfig, PaletteMode } from './types'
import { generatePaletteV1 } from './v1'
import { generatePaletteV2 } from './v2'

export function resolveEngineVersion(config: PaletteConfig): EngineVersion {
  const fromExtensions = config.extensions?.colorEngineVersion
  const candidate = config.engineVersion ?? (fromExtensions === 1 || fromExtensions === 2 ? fromExtensions : undefined)
  return candidate === 1 ? 1 : 2
}

export function generatePalette(
  config: PaletteConfig,
  seed = 0,
  mode: PaletteMode = 'light',
): GeneratedPalette {
  const palette = resolveEngineVersion(config) === 2
    ? generatePaletteV2(config, seed, mode)
    : generatePaletteV1(config, seed)
  const modeOverrides = config.extensions?.themeOverrides
  if (modeOverrides && typeof modeOverrides === 'object') {
    const overrides = (modeOverrides as Record<string, unknown>)[mode]
    if (overrides && typeof overrides === 'object') {
      const mergedOverrides = { ...(overrides as Record<string, unknown>), ...config.overrides }
      for (const [key, value] of Object.entries(mergedOverrides)) {
        if (typeof value !== 'string') continue
        const [role, token] = key.split('.')
        if (role && ['success', 'warning', 'error', 'info'].includes(role) && (token === 'base' || token === '500')) {
          palette.semantic[role as keyof typeof palette.semantic] = value
        } else if (role && token && ['primary', 'secondary', 'accent', 'neutral'].includes(role)) {
          const scale = palette[role as keyof Pick<GeneratedPalette, 'primary' | 'secondary' | 'accent' | 'neutral'>]
          const shade = token === 'base' ? 500 : Number(token)
          if (shade in scale) scale[shade as keyof typeof scale] = value
        }
      }
    }
  }
  return palette
}
