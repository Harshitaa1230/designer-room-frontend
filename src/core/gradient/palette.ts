import { deltaEOkLab, SEMANTIC_NAMES, SHADES, SCALE_ROLES } from '@dr/color-engine'
import { converter } from 'culori'
import { colorAt } from './interpolate'
import type { GeneratedPalette, Shade } from '@dr/color-engine'
import type { Gradient, GradientBuildMode, Stop } from './types'

export interface BuildStopsOptions {
  includeShades?: boolean
  includeSemantic?: boolean
  intermediateStops?: number
  seed?: number
  currentStops?: readonly Stop[]
}

export interface PaletteChangeSubscription {
  subscribe: (listener: () => void) => () => void
  getGradient: () => Gradient
  getPalette: () => GeneratedPalette
  setGradient: (gradient: Gradient) => void
}

const toOklch = converter('oklch')

function paletteColors(palette: GeneratedPalette, options: BuildStopsOptions): Stop[] {
  const candidates: Stop[] = []
  for (const role of SCALE_ROLES) {
    const shades: readonly Shade[] = options.includeShades ? SHADES : [500]
    for (const shade of shades) {
      candidates.push({
        id: `${role}-${shade}`,
        token: `${role}.${shade}`,
        color: palette[role][shade],
        position: 0,
      })
    }
  }
  if (options.includeSemantic !== false) {
    for (const name of SEMANTIC_NAMES) {
      candidates.push({
        id: `semantic-${name}`,
        token: `semantic.${name}.base`,
        color: palette.semantic[name],
        position: 0,
      })
    }
  }

  const seen = new Set<string>()
  return candidates.filter((stop) => {
    const color = stop.color.toLowerCase()
    if (seen.has(color)) return false
    seen.add(color)
    return true
  })
}

function withEvenPositions(stops: Stop[]): Stop[] {
  if (stops.length < 2) throw new RangeError('A palette gradient requires at least two distinct colors.')
  return stops.map((stop, index) => ({ ...stop, position: (index / (stops.length - 1)) * 100 }))
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

function shuffled<T>(values: T[], seed: number): T[] {
  const result = [...values]
  const random = seededRandom(seed)
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

function orderByLightness(stops: Stop[]): Stop[] {
  return [...stops].sort((a, b) => {
    const left = toOklch(a.color)
    const right = toOklch(b.color)
    return (left?.l ?? 0) - (right?.l ?? 0)
  })
}

function orderByHue(stops: Stop[]): Stop[] {
  return [...stops].sort((a, b) => {
    const left = toOklch(a.color)
    const right = toOklch(b.color)
    const hueDifference = (left?.h ?? 0) - (right?.h ?? 0)
    return hueDifference || (left?.l ?? 0) - (right?.l ?? 0)
  })
}

function harmonicStops(stops: Stop[]): Stop[] {
  const primary = stops.find((stop) => stop.token === 'primary.500') ?? stops[0]
  const selected = [primary]
  const remaining = stops.filter((stop) => stop !== primary)

  while (selected.length < Math.min(3, stops.length)) {
    let bestIndex = 0
    let bestDistance = -1
    remaining.forEach((candidate, index) => {
      const nearestDistance = Math.min(...selected.map((chosen) => deltaEOkLab(chosen.color, candidate.color)))
      if (nearestDistance > bestDistance) {
        bestDistance = nearestDistance
        bestIndex = index
      }
    })
    selected.push(remaining.splice(bestIndex, 1)[0])
  }

  return selected
}

function smoothStops(stops: Stop[], count: number): Stop[] {
  const result: Stop[] = []
  stops.forEach((stop, index) => {
    result.push({ ...stop })
    const next = stops[index + 1]
    if (!next) return
    for (let sampleIndex = 1; sampleIndex <= count; sampleIndex += 1) {
      const fraction = sampleIndex / (count + 1)
      result.push({
        id: `${stop.id}-${next.id}-smooth-${sampleIndex}`,
        color: colorAt(stops, (stop.position + (next.position - stop.position) * fraction) / 100, 'oklch'),
        position: stop.position + (next.position - stop.position) * fraction,
      })
    }
  })
  return result
}

function shuffleStops(stops: Stop[], options: BuildStopsOptions): Stop[] {
  const seed = options.seed ?? 0
  const current = options.currentStops
  if (!current?.length) return shuffled(stops, seed)

  const pool = shuffled(stops, seed)
  let poolIndex = 0
  return current.map((stop) => {
    if (stop.locked) return { ...stop }
    const candidate = pool[poolIndex % pool.length]
    poolIndex += 1
    return { ...stop, color: candidate.color, token: candidate.token }
  })
}

/** Build gradient stops from the four palette scales and semantic colors. */
export function buildStops(
  palette: GeneratedPalette,
  mode: GradientBuildMode,
  options: BuildStopsOptions = {},
): Stop[] {
  const candidates = paletteColors(palette, options)
  if (candidates.length < 2) throw new RangeError('A palette gradient requires at least two distinct colors.')

  switch (mode) {
    case 'lightness':
      return withEvenPositions(orderByLightness(candidates))
    case 'hue':
      return withEvenPositions(orderByHue(candidates))
    case 'smooth': {
      const ordered = withEvenPositions(candidates)
      const count = Math.min(16, Math.max(0, Math.round(options.intermediateStops ?? 1)))
      return smoothStops(ordered, count)
    }
    case 'harmonic':
      return withEvenPositions(harmonicStops(candidates))
    case 'shuffle': {
      const shuffledStops = shuffleStops(candidates, options)
      return options.currentStops?.length ? shuffledStops : withEvenPositions(shuffledStops)
    }
    case 'ordered':
    default:
      return withEvenPositions(candidates)
  }
}

/** Rebuild a gradient from its source palette only while its link remains active. */
export function syncFromPalette(gradient: Gradient, palette: GeneratedPalette): Gradient {
  const source = gradient.source
  if (!source?.linked) return gradient

  return {
    ...gradient,
    stops: buildStops(palette, source.mode ?? 'ordered', {
      includeShades: source.includeShades,
      includeSemantic: source.includeSemantic,
      intermediateStops: source.intermediateStops,
      seed: source.seed,
      currentStops: gradient.stops,
    }),
  }
}

/** Adapt a palette store subscription to linked-gradient synchronization. */
export function subscribeToPaletteChanges({
  subscribe,
  getGradient,
  getPalette,
  setGradient,
}: PaletteChangeSubscription): () => void {
  return subscribe(() => {
    const current = getGradient()
    const updated = syncFromPalette(current, getPalette())
    if (updated !== current) setGradient(updated)
  })
}
