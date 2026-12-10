export function paletteTokens(palette: { primary: Record<number, string>; secondary: Record<number, string>; accent: Record<number, string>; neutral: Record<number, string>; semantic?: Record<string, { base?: string }> }): Record<string, string> {
  const tokens: Record<string, string> = { 'color.onPrimary': 'var(--icon-inverse)' }
  for (const role of ['primary', 'secondary', 'accent', 'neutral'] as const) {
    for (const [shade, value] of Object.entries(palette[role])) tokens[`color.${role}.${shade}`] = value
  }
  for (const [name, value] of Object.entries(palette.semantic ?? {})) if (value.base) tokens[`color.semantic.${name}`] = value.base
  return tokens
}
