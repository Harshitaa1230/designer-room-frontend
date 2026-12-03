import { deltaEOkLab, generatePalette } from '@dr/color-engine'
import { converter } from 'culori'
import { describe, expect, it, vi } from 'vitest'
import { buildStops, subscribeToPaletteChanges, syncFromPalette } from './index'
import type { Gradient } from './types'

const config = {
  schemaVersion: 1 as const,
  engineVersion: 2 as const,
  baseColors: { primary: '#1769aa', secondary: null, accent: null },
  harmonyMode: 'analogous' as const,
  overrides: {},
  locks: [],
  themeModes: { light: true, dark: true },
  neutralTint: 'cool' as const,
}

const gradient: Gradient = {
  version: 1,
  id: 'linked-gradient',
  name: 'Linked',
  type: 'linear',
  angle: 90,
  colorSpace: 'oklch',
  stops: [
    { id: 'locked', token: 'primary.500', color: '#1769aa', position: 0, locked: true },
    { id: 'open', token: 'secondary.500', color: '#ff0000', position: 100 },
  ],
  source: { paletteId: 'palette-1', linked: true, mode: 'ordered' },
}

const toOklch = converter('oklch')

describe('palette to gradient', () => {
  const palette = generatePalette(config)

  it('builds ordered base-color and semantic stops with stable token names', () => {
    const stops = buildStops(palette, 'ordered')

    expect(stops.map((stop) => stop.token)).toEqual([
      'primary.500', 'secondary.500', 'accent.500', 'neutral.500',
      'semantic.success.base', 'semantic.warning.base', 'semantic.error.base', 'semantic.info.base',
    ])
    expect(stops[0].position).toBe(0)
    expect(stops.at(-1)?.position).toBe(100)
    expect(buildStops(palette, 'ordered', { includeSemantic: false })).toHaveLength(4)
    expect(buildStops(palette, 'ordered', { includeShades: true }).length).toBeGreaterThanOrEqual(44)
  })

  it('orders stops by OKLCH lightness and hue', () => {
    const lightness = buildStops(palette, 'lightness').map((stop) => toOklch(stop.color)!.l!)
    const hue = buildStops(palette, 'hue').map((stop) => toOklch(stop.color)!.h ?? 0)

    expect(lightness).toEqual([...lightness].sort((a, b) => a - b))
    expect(hue).toEqual([...hue].sort((a, b) => a - b))
  })

  it('inserts OKLCH midpoint colors for smooth mode', () => {
    const ordered = buildStops(palette, 'ordered')
    const smooth = buildStops(palette, 'smooth')

    expect(smooth.length).toBeGreaterThan(ordered.length)
    expect(smooth.every((stop, index) => index === 0 || stop.position > smooth[index - 1].position)).toBe(true)
    expect(buildStops(palette, 'smooth', { intermediateStops: 0 })).toEqual(ordered)
  })

  it('selects three perceptually separated stops in harmonic mode', () => {
    const stops = buildStops(palette, 'harmonic')

    expect(stops).toHaveLength(3)
    expect(deltaEOkLab(stops[0].color, stops[1].color)).toBeGreaterThan(0.08)
    expect(deltaEOkLab(stops[0].color, stops[2].color)).toBeGreaterThan(0.08)
    expect(deltaEOkLab(stops[1].color, stops[2].color)).toBeGreaterThan(0.08)
  })

  it('shuffles deterministically and preserves locked stops and positions', () => {
    const currentStops = [
      gradient.stops[0],
      { id: 'middle', token: 'accent.500', color: '#00ff00', position: 41, locked: true },
      { ...gradient.stops[1], position: 100 },
    ]
    const options = { seed: 42, currentStops }
    const first = buildStops(palette, 'shuffle', options)
    const second = buildStops(palette, 'shuffle', options)

    expect(first).toEqual(second)
    expect(first[0]).toEqual(currentStops[0])
    expect(first[1]).toEqual(currentStops[1])
    expect(first.map((stop) => stop.position)).toEqual([0, 41, 100])
    expect(buildStops(palette, 'shuffle', { seed: 42 })).toEqual(buildStops(palette, 'shuffle', { seed: 42 }))
  })

  it('updates linked gradients and leaves detached gradients untouched', () => {
    const original = generatePalette(config)
    const changed = generatePalette({ ...config, baseColors: { primary: '#db3a68', secondary: null, accent: null } })
    const linked = syncFromPalette(gradient, changed)
    const detached = { ...gradient, source: { ...gradient.source!, linked: false } }

    expect(linked.stops).not.toEqual(gradient.stops)
    expect(syncFromPalette(detached, changed)).toBe(detached)
    expect(syncFromPalette(gradient, original).stops).toEqual(buildStops(original, 'ordered'))
  })

  it('subscribes to palette updates and syncs only linked gradients', () => {
    const subscribe = vi.fn((listener: () => void) => {
      listener()
      return () => undefined
    })
    const setGradient = vi.fn()

    subscribeToPaletteChanges({
      subscribe,
      getGradient: () => gradient,
      getPalette: () => palette,
      setGradient,
    })

    expect(subscribe).toHaveBeenCalledOnce()
    expect(setGradient).toHaveBeenCalledOnce()
    expect((setGradient.mock.calls[0][0] as Gradient).source?.linked).toBe(true)
  })
})
