import { formatHex8, formatRgb, interpolate, parse, type Color } from 'culori'
import type { ColorSpace, Stop } from './types'

function preparedColor(stop: Stop): Color {
  const parsed = parse(stop.color)
  if (!parsed) throw new TypeError(`Invalid gradient stop color: ${stop.color}`)
  return { ...parsed, ...(stop.alpha === undefined ? {} : { alpha: stop.alpha }) } as Color
}

function createInterpolator(stops: Stop[], space: ColorSpace) {
  if (stops.length < 2) throw new RangeError('Color interpolation requires at least two stops.')
  const ordered = [...stops].sort((a, b) => a.position - b.position)
  const colors = ordered.map((stop) => [preparedColor(stop), stop.position / 100] as [Color, number])
  const interpolateAt = interpolate(colors, space === 'oklch' ? 'oklch' : 'rgb')
  return (t: number) => interpolateAt(Number.isFinite(t) ? t : 0)
}

/** Sample a gradient at a normalized position from 0 to 1. */
export function colorAt(stops: Stop[], t: number, space: ColorSpace = 'oklch'): string {
  const color = createInterpolator(stops, space)(Math.min(1, Math.max(0, t)))
  return color.alpha === undefined || color.alpha >= 1 ? formatHex8(color).slice(0, 7) : formatRgb(color)
}

export function createColorSampler(stops: Stop[], space: ColorSpace) {
  const sample = createInterpolator(stops, space)
  return (t: number) => sample(t)
}
