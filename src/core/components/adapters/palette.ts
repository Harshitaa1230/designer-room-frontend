export function paletteTokens(palette: {
  primary: Record<number, string>
  secondary: Record<number, string>
  accent: Record<number, string>
  neutral: Record<number, string>
  semantic?: Record<string, string | { base?: string }>
  meta?: { engineVersion?: number; background?: string; surface?: string }
}): Record<string, string> {
  const tokens: Record<string, string> = { 'color.onPrimary': 'var(--icon-inverse)' }
  for (const role of ['primary', 'secondary', 'accent', 'neutral'] as const) {
    for (const [shade, value] of Object.entries(palette[role])) tokens[`color.${role}.${shade}`] = value
    tokens[`color.${role}.base`] = palette[role][500]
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
