import { generateAdaptiveHarmony, parseHex, SHADES } from 'adaptive-harmony'

export const DEFAULT_PRIMARY = '#FF5A00'

export function normalizeHex(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const text = value.trim()
  const parsed = parseHex(text.startsWith('#') ? text : `#${text}`)
  return parsed.ok ? parsed.value.normalized : null
}

export function buildPalette(primary: string) {
  const result = generateAdaptiveHarmony({ primary })
  return {
    primary: result.primary.normalized,
    assignedShade: result.primary.assignedShade,
    shades: SHADES.map((shade) => ({ shade, hex: result.shades[shade] })),
  }
}
