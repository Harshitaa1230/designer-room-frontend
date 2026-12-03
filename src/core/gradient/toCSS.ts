import { converter, formatRgb, parse } from 'culori'
import { validate } from './validate'
import type { Color, Oklch } from 'culori'
import type { Gradient, GradientType } from './types'

const toOklch = converter('oklch')

function gradientName(type: GradientType): string {
  return `${type.startsWith('repeating-') ? 'repeating-' : ''}${type.replace('repeating-', '')}-gradient`
}

function cssColor(value: string, alpha?: number, space?: 'oklch'): string {
  const parsed = parse(value)!
  const color = { ...parsed, ...(alpha === undefined ? {} : { alpha }) } as Color
  if (space === 'oklch') {
    const oklch = toOklch(color) as Oklch
    const l = Number((oklch.l ?? 0).toFixed(4))
    const c = Number((oklch.c ?? 0).toFixed(4))
    const h = Number((oklch.h ?? 0).toFixed(1))
    const opacity = color.alpha === undefined ? '' : ` / ${Number(color.alpha.toFixed(3))}`
    return `oklch(${l} ${c} ${h}${opacity})`
  }
  return formatRgb(color)
}

function stopList(gradient: Gradient, space?: 'oklch'): string {
  return gradient.stops
    .map((stop) => `${cssColor(stop.color, stop.alpha, space)} ${stop.position}%`)
    .join(', ')
}

function gradientValue(gradient: Gradient, space?: 'oklch'): string {
  const name = gradientName(gradient.type)
  const interpolation = space ? ` in ${space}` : ''
  const prefix = gradient.type.endsWith('radial')
    ? `circle at center${interpolation}`
    : `${gradient.angle}deg${interpolation}`
  return `${name}(${prefix}, ${stopList(gradient, space)})`
}

/** Return CSS declarations with an sRGB declaration before the optional OKLCH declaration. */
export function toCSS(gradientInput: Gradient, options: { fallback?: boolean } = {}): string {
  const gradient = validate(gradientInput)
  const fallback = options.fallback ?? true
  const fallbackValue = gradientValue(gradient)
  const primaryValue = gradient.colorSpace === 'oklch' ? gradientValue(gradient, 'oklch') : fallbackValue
  if (!fallback || gradient.colorSpace !== 'oklch') return `background-image: ${primaryValue};`
  return `background-image: ${fallbackValue};\nbackground-image: ${primaryValue};`
}
