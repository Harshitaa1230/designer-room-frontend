import { clampChroma, converter } from 'culori'
import { createColorSampler } from './interpolate'
import { validate } from './validate'
import type { Gradient, GradientType } from './types'

export interface CanvasPixels {
  width: number
  height: number
  data: Uint8ClampedArray
}

const toRgb = converter('rgb')

function normalizedPosition(type: GradientType, angle: number, x: number, y: number, width: number, height: number): number {
  if (type.endsWith('radial')) {
    const dx = (x - width / 2) / (width / 2)
    const dy = (y - height / 2) / (height / 2)
    return Math.hypot(dx, dy) / Math.SQRT2
  }

  const radians = (angle * Math.PI) / 180
  const dx = Math.sin(radians)
  const dy = -Math.cos(radians)
  const halfLength = (Math.abs(dx) * width + Math.abs(dy) * height) / 2
  const projection = ((x - width / 2) * dx + (y - height / 2) * dy + halfLength) / (2 * halfLength)
  return projection
}

function wrapRepeating(position: number, first: number, last: number): number {
  const start = first / 100
  const span = (last - first) / 100
  if (span <= 0) return start
  return start + ((((position - start) % span) + span) % span)
}

/** Render into raw RGBA pixels; this module does not depend on DOM or Canvas APIs. */
export function toCanvas(
  gradientInput: Gradient,
  width: number,
  height: number,
  options: { dither?: boolean } = {},
): CanvasPixels {
  if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
    throw new RangeError('Canvas dimensions must be positive integers.')
  }

  const gradient = validate(gradientInput)
  const sampler = createColorSampler(gradient.stops, gradient.colorSpace)
  const data = new Uint8ClampedArray(width * height * 4)
  const first = gradient.stops[0].position
  const last = gradient.stops[gradient.stops.length - 1].position

  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      let position = normalizedPosition(gradient.type, gradient.angle, column + 0.5, row + 0.5, width, height)
      if (gradient.type.startsWith('repeating-')) position = wrapRepeating(position, first, last)
      const sampled = sampler(position)
      const inGamut = sampled.mode === 'oklch' ? clampChroma(sampled, 'oklch', 'rgb') : sampled
      const rgb = toRgb(inGamut)
      const offset = (row * width + column) * 4
      const noise = options.dither ? ((((row * 73856093) ^ (column * 19349663)) & 1) - 0.5) : 0
      data[offset] = Math.round(Math.min(1, Math.max(0, rgb!.r)) * 255 + noise)
      data[offset + 1] = Math.round(Math.min(1, Math.max(0, rgb!.g)) * 255 + noise)
      data[offset + 2] = Math.round(Math.min(1, Math.max(0, rgb!.b)) * 255 + noise)
      data[offset + 3] = Math.round(Math.min(1, Math.max(0, rgb!.alpha ?? 1)) * 255)
    }
  }

  return { width, height, data }
}
