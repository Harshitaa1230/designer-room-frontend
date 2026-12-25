import { generateAdaptiveHarmony, parseHex, SHADES } from 'adaptive-harmony'

export const DEFAULT_PRIMARY = '#FF5A00'

export function normalizeHex(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const text = value.trim()
  const parsed = parseHex(text.startsWith('#') ? text : `#${text}`)
  return parsed.ok ? parsed.value.normalized : null
}

export function readableTextColor(hex: string): '#FFFFFF' | '#111111' {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b
  // Pick whichever of white or near-black has the higher WCAG contrast.
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.0556 ? '#FFFFFF' : '#111111'
}

export function buildPalette(primary: string) {
  const result = generateAdaptiveHarmony({ primary })
  return {
    primary: result.primary.normalized,
    assignedShade: result.primary.assignedShade,
    shades: SHADES.map((shade) => ({ shade, hex: result.shades[shade] })),
  }
}
