import { normalizeColor, resolveEngineVersion, type PaletteConfig, type PaletteMode } from '@dr/color-engine'

export function paletteTokens(palette: {
  primary: Record<number, string>
  secondary: Record<number, string>
  accent: Record<number, string>
  neutral: Record<number, string>
  semantic?: Record<string, string | { base?: string }>
  meta?: { engineVersion?: number; background?: string; surface?: string }
}, config?: PaletteConfig, mode: PaletteMode = 'light'): Record<string, string> {
  const tokens: Record<string, string> = { 'color.onPrimary': 'var(--icon-inverse)' }
  let overrides: Record<string, string> = {}
  if (config && resolveEngineVersion(config) === 2) {
    const raw = config.extensions?.['themeOverrides']
    const themeValues = raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)[mode]
      : undefined
    if (themeValues && typeof themeValues === 'object' && !Array.isArray(themeValues)) {
      overrides = Object.fromEntries(Object.entries(themeValues).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
    }
    overrides = { ...overrides, ...config.overrides }
  }
  for (const role of ['primary', 'secondary', 'accent', 'neutral'] as const) {
    for (const [shade, value] of Object.entries(palette[role])) tokens[`color.${role}.${shade}`] = value
    tokens[`color.${role}.base`] = normalizeColor(overrides[`${role}.base`]) ?? palette[role][500]
  }
  for (const [name, value] of Object.entries(palette.semantic ?? {})) {
    const color = typeof value === 'string' ? value : value.base
    if (color) tokens[`color.semantic.${name}`] = color
  }
  if (palette.meta?.engineVersion === 2) {
    if (palette.meta.background) tokens['color.background'] = palette.meta.background
    if (palette.meta.surface) tokens['color.surface'] = palette.meta.surface
  }
  return tokens
}
