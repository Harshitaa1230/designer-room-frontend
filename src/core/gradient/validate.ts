import { formatHex, parse } from 'culori'
import { GradientSchema } from './schema'
import type { Gradient, Stop } from './types'

function uniqueId(value: string, seen: Set<string>): string {
  const base = value.trim() || 'stop'
  let candidate = base
  let suffix = 2
  while (seen.has(candidate)) candidate = `${base}-${suffix++}`
  seen.add(candidate)
  return candidate
}

/** Normalize stop order, positions, ids and color values before engine operations. */
export function validate(input: Gradient): Gradient {
  if (!Array.isArray(input.stops) || input.stops.length < 2) {
    throw new RangeError('A gradient must have at least two color stops.')
  }

  const seenIds = new Set<string>()
  const stops: Stop[] = input.stops.map((stop) => {
    const parsed = parse(stop.color)
    if (!parsed) throw new TypeError(`Invalid gradient stop color: ${stop.color}`)
    const color = formatHex(parsed)
    const alpha = stop.alpha === undefined ? parsed.alpha : stop.alpha
    return {
      ...stop,
      id: uniqueId(stop.id, seenIds),
      color,
      position: Number.isFinite(stop.position) ? Math.min(100, Math.max(0, stop.position)) : 0,
      ...(alpha === undefined ? {} : { alpha: Math.min(1, Math.max(0, alpha)) }),
    }
  }).sort((a, b) => a.position - b.position)

  const hints = input.hints?.map((hint) => ({ ...hint, id: uniqueId(hint.id, seenIds) }))
  const normalized: Gradient = {
    ...input,
    angle: Number.isFinite(input.angle) ? Math.min(360, Math.max(0, input.angle)) : 90,
    stops,
    ...(hints ? { hints } : {}),
  }

  return GradientSchema.parse(normalized)
}
