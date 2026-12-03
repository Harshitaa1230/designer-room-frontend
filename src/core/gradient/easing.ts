import { colorAt } from './interpolate'
import type { Easing, Stop } from './types'

const EASING_FUNCTIONS: Record<Easing, (t: number) => number> = {
  linear: (t) => t,
  'ease-in': (t) => t * t,
  'ease-out': (t) => 1 - (1 - t) ** 2,
  'ease-in-out': (t) => t * t * (3 - 2 * t),
}

/** Approximate an easing curve with eight intermediate stops per segment. */
export function applyEasing(stops: Stop[], easing: Easing): Stop[] {
  if (stops.length < 2) throw new RangeError('Easing requires at least two stops.')
  const ordered = [...stops].sort((a, b) => a.position - b.position)
  const output: Stop[] = []
  const ease = EASING_FUNCTIONS[easing]
  const intermediateCount = 8

  ordered.forEach((stop, index) => {
    output.push({ ...stop })
    const next = ordered[index + 1]
    if (!next) return

    for (let sampleIndex = 1; sampleIndex <= intermediateCount; sampleIndex += 1) {
      const localPosition = sampleIndex / (intermediateCount + 1)
      const position = stop.position + (next.position - stop.position) * localPosition
      const sampleAt = (stop.position + (next.position - stop.position) * ease(localPosition)) / 100
      output.push({
        id: `${stop.id}-${next.id}-${easing}-${sampleIndex}`,
        color: colorAt(ordered, sampleAt, 'oklch'),
        position,
      })
    }
  })

  return output.sort((a, b) => a.position - b.position)
}
