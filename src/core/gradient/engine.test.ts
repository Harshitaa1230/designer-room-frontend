import { converter, parse } from 'culori'
import { describe, expect, it } from 'vitest'
import { applyEasing, colorAt, toCanvas, toCSS, toSVG, validate } from './index'
import type { Gradient, Stop } from './types'

const stops: Stop[] = [
  { id: 'blue', color: '#0000ff', position: 100 },
  { id: 'orange', color: '#ff8000', position: 0 },
]

const gradient = (type: Gradient['type'] = 'linear'): Gradient => ({
  version: 1,
  id: `sample-${type}`,
  name: 'Sample',
  type,
  angle: 90,
  colorSpace: 'oklch',
  stops: [
    { id: 'start', color: '#0000ff', position: 0 },
    { id: 'end', color: '#ff8000', position: 100 },
  ],
})

describe('gradient core', () => {
  it('sorts stops, clamps positions, and makes stop ids unique', () => {
    const result = validate({
      ...gradient(),
      stops: [
        { id: 'same', color: '#0000ff', position: 120 },
        { id: 'same', color: '#ff8000', position: -10 },
      ],
    })

    expect(result.stops.map(({ position }) => position)).toEqual([0, 100])
    expect(new Set(result.stops.map(({ id }) => id)).size).toBe(2)
    expect(result.stops[0].color).toBe('#ff8000')
  })

  it('rejects invalid colors and gradients with fewer than two stops', () => {
    expect(() => validate({ ...gradient(), stops: [gradient().stops[0]] })).toThrow(/at least two/)
    expect(() => validate({
      ...gradient(),
      stops: [
        { id: 'one', color: 'not-a-color', position: 0 },
        { id: 'two', color: '#ffffff', position: 100 },
      ],
    })).toThrow(/Invalid gradient stop color/)
  })

  it('repairs empty ids, non-finite positions and angles, and disambiguates hint ids', () => {
    const result = validate({
      ...gradient(),
      angle: Number.NaN,
      stops: [
        { id: '', color: '#0000ff', position: Number.NaN },
        { id: 'hint', color: '#ff8000', position: 100, alpha: 2 },
      ],
      hints: [{ id: 'hint', leftStopId: 'stop-1', rightStopId: 'stop-2', position: 50 }],
    })

    expect(result.angle).toBe(90)
    expect(result.stops[0].id).toBe('stop')
    expect(result.stops[0].position).toBe(0)
    expect(result.stops[1].alpha).toBe(1)
    expect(result.hints?.[0].id).toBe('hint-2')
  })

  it('uses perceptual OKLCH interpolation for a blue to orange midpoint', () => {
    const middle = parse(colorAt(stops.slice().reverse(), 0.5, 'oklch'))
    const oklch = converter('oklch')(middle!)

    expect(oklch.c).toBeGreaterThan(0.08)
  })

  it('clamps interpolation samples and supports alpha stops', () => {
    const alphaStops = [
      { id: 'transparent', color: '#0000ff', position: 0, alpha: 0 },
      { id: 'opaque', color: '#ff8000', position: 100, alpha: 1 },
    ]

    expect(colorAt(alphaStops, -1, 'srgb')).toMatch(/rgba\(0, 0, 255, 0\)/)
    expect(colorAt(alphaStops, Number.NaN, 'oklch')).toBe('rgba(0, 0, 255, 0)')
    expect(colorAt(alphaStops, 2, 'oklch')).toBe('#ff8000')
    expect(() => colorAt([], 0.5)).toThrow(/at least two stops/)
    expect(() => colorAt([
      { id: 'invalid-1', color: 'invalid', position: 0 },
      { id: 'invalid-2', color: '#ffffff', position: 100 },
    ], 0.5)).toThrow(/Invalid gradient stop color/)
  })

  it('generates evenly positioned intermediate stops for easing', () => {
    const eased = applyEasing(gradient().stops, 'ease-in')

    expect(eased.length).toBeGreaterThanOrEqual(10)
    expect(eased[0].position).toBe(0)
    expect(eased.at(-1)?.position).toBe(100)
    expect(eased.every((stop, index) => index === 0 || stop.position > eased[index - 1].position)).toBe(true)
  })

  it.each(['linear', 'ease-out', 'ease-in-out'] as const)('supports %s easing', (easing) => {
    expect(applyEasing(gradient().stops, easing)).toHaveLength(10)
  })

  it('keeps positions when applying linear easing', () => {
    expect(applyEasing(gradient().stops, 'linear')).toHaveLength(10)
    expect(() => applyEasing([gradient().stops[0]], 'linear')).toThrow(/at least two stops/)
  })

  it.each(['linear', 'radial', 'repeating-linear', 'repeating-radial'] as const)(
    'emits browser fallback and OKLCH CSS for %s gradients',
    (type) => {
      const css = toCSS(gradient(type))

      expect(css).toContain('background-image:')
      expect(css).toContain('rgb(0, 0, 255)')
      expect(css).toContain('in oklch')
      expect(css).toContain(type.startsWith('repeating-') ? 'repeating-' : `${type}-gradient`)
      expect(css).toMatchSnapshot()
    },
  )

  it('preserves alpha in sRGB and OKLCH CSS declarations', () => {
    const alphaGradient = {
      ...gradient(),
      stops: [
        { id: 'start', color: '#0000ff', position: 0, alpha: 0.25 },
        { id: 'end', color: '#ff8000', position: 100 },
      ],
    }
    const css = toCSS(alphaGradient)

    expect(css).toContain('rgba(0, 0, 255, 0.25)')
    expect(css).toContain('oklch(0.452 0.3132 264.1 / 0.25)')
  })

  it('can omit the fallback declaration when requested', () => {
    const css = toCSS(gradient(), { fallback: false })

    expect(css).toContain('in oklch')
    expect(css.match(/background-image:/g)).toHaveLength(1)
  })

  it('keeps sRGB gradients in sRGB without adding an OKLCH declaration', () => {
    const css = toCSS({ ...gradient(), colorSpace: 'srgb' })

    expect(css).toContain('rgb(0, 0, 255)')
    expect(css).not.toContain('in oklch')
    expect(css.match(/background-image:/g)).toHaveLength(1)
  })

  it('writes linear and radial SVG gradients with alpha stops', () => {
    const value = { ...gradient('linear'), stops: [
      { id: 'one', color: '#0000ff', position: 0, alpha: 0.25 },
      { id: 'two', color: '#ff8000', position: 100 },
    ] }

    expect(toSVG(value)).toContain('stop-opacity="0.25"')
    expect(toSVG(value)).toContain('<linearGradient')
    expect(toSVG({ ...value, type: 'radial' })).toContain('<radialGradient')
    expect(toSVG({ ...value, type: 'repeating-linear' })).toContain('spreadMethod="repeat"')
  })

  it('renders pixel data in Node without a DOM canvas', () => {
    const image = toCanvas(gradient(), 2, 2, { dither: true })

    expect(image.width).toBe(2)
    expect(image.height).toBe(2)
    expect(image.data).toBeInstanceOf(Uint8ClampedArray)
    expect(image.data).toHaveLength(16)
    expect(toCanvas({ ...gradient(), type: 'radial' }, 2, 2).data).toHaveLength(16)
    expect(toCanvas({ ...gradient(), type: 'repeating-linear', colorSpace: 'srgb' }, 2, 2).data).toHaveLength(16)
    expect(toCanvas({
      ...gradient('repeating-radial'),
      stops: [
        { id: 'one', color: '#000000', position: 25 },
        { id: 'two', color: '#ffffff', position: 25 },
      ],
    }, 2, 2).data).toHaveLength(16)
  })

  it('rejects invalid pixel dimensions', () => {
    expect(() => toCanvas(gradient(), 0, 2)).toThrow(/positive integers/)
    expect(() => toCanvas(gradient(), 2.5, 2)).toThrow(/positive integers/)
  })
})
