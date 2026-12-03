import { formatHex, parse } from 'culori'
import { validate } from './validate'
import type { Gradient } from './types'

function xml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function number(value: number): string {
  return Number(value.toFixed(4)).toString()
}

function gradientId(value: string): string {
  return `gradient-${value.replace(/[^a-zA-Z0-9_-]/g, '-')}`
}

/** Serialize linear and radial gradients to a standalone SVG. */
export function toSVG(gradientInput: Gradient, width = 1024, height = 1024): string {
  const gradient = validate(gradientInput)
  const id = gradientId(gradient.id)
  const repeating = gradient.type.startsWith('repeating-') ? ' spreadMethod="repeat"' : ''
  const stops = gradient.stops.map((stop) => {
    const parsed = parse(stop.color)!
    const opacity = stop.alpha ?? parsed.alpha ?? 1
    return `<stop offset="${number(stop.position)}%" stop-color="${formatHex(parsed)}"${opacity < 1 ? ` stop-opacity="${number(opacity)}"` : ''}/>`
  }).join('')

  const definition = gradient.type.endsWith('radial')
    ? `<radialGradient id="${id}" cx="50%" cy="50%" r="50%"${repeating}>${stops}</radialGradient>`
    : (() => {
      const radians = (gradient.angle * Math.PI) / 180
      const dx = Math.sin(radians)
      const dy = -Math.cos(radians)
      const halfLength = (Math.abs(dx) + Math.abs(dy)) / 2
      const x1 = 0.5 - (dx * halfLength)
      const y1 = 0.5 - (dy * halfLength)
      const x2 = 0.5 + (dx * halfLength)
      const y2 = 0.5 + (dy * halfLength)
      return `<linearGradient id="${id}" x1="${number(x1 * 100)}%" y1="${number(y1 * 100)}%" x2="${number(x2 * 100)}%" y2="${number(y2 * 100)}%"${repeating}>${stops}</linearGradient>`
    })()

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(1, Math.round(width))}" height="${Math.max(1, Math.round(height))}" viewBox="0 0 ${Math.max(1, Math.round(width))} ${Math.max(1, Math.round(height))}"><defs>${definition}</defs><rect width="100%" height="100%" fill="url(#${xml(id)})"/></svg>`
}
