import { converter, formatHex, formatHsl, formatRgb, parse } from 'culori'
import { normalizeHex } from './palette'

export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'oklch'

export interface HsvValues {
  h: number
  s: number
  v: number
}

export function colorToHsv(color: string): HsvValues {
  const parsed = parse(color)
  if (!parsed) return { h: 0, s: 0, v: 0 }
  const c = converter('hsv')(parsed)
  return { h: c.h ?? 0, s: c.s, v: c.v }
}

export function colorFromHsv({ h, s, v }: HsvValues): string {
  return formatHex({ mode: 'hsv', h, s, v }).toUpperCase()
}

export function formatColorValue(color: string, format: ColorFormat): string {
  const parsed = parse(color)
  if (!parsed) return color
  if (format === 'rgb') return formatRgb(parsed)
  if (format === 'hsl') return formatHsl(parsed)
  if (format === 'oklch') {
    const c = converter('oklch')(parsed)
    return `oklch(${c.l.toFixed(4)} ${c.c.toFixed(4)} ${(c.h ?? 0).toFixed(2)})`
  }
  return formatHex(parsed).toUpperCase()
}

export function parseColorValue(value: string, format: ColorFormat): string | null {
  if (format === 'hex') return normalizeHex(value)
  const parsed = parse(value.trim())
  return parsed ? formatHex(parsed).toUpperCase() : null
}
