import { describe, expect, it } from 'vitest'
import { GradientSchema } from './schema'

describe('GradientSchema', () => {
  it('parses a persisted gradient sample', () => {
    const sample = {
      version: 1,
      id: 'gradient-sunset',
      name: 'Sunset',
      type: 'linear',
      angle: 135,
      colorSpace: 'oklch',
      stops: [
        { id: 'stop-1', token: 'primary.500', color: '#245bff', position: 0, locked: true },
        { id: 'stop-2', color: '#ff7043', position: 100, alpha: 0.9 },
      ],
      hints: [{ id: 'hint-1', leftStopId: 'stop-1', rightStopId: 'stop-2', position: 55 }],
      easing: 'linear',
      source: {
        paletteId: 'palette-1',
        linked: true,
        mode: 'smooth',
        includeShades: false,
        includeSemantic: true,
        intermediateStops: 2,
        seed: 42,
      },
    }

    expect(GradientSchema.parse(sample)).toEqual(sample)
  })

  it('rejects gradients with fewer than two stops or invalid stop positions', () => {
    expect(() => GradientSchema.parse({
      version: 1,
      id: 'invalid',
      name: 'Invalid',
      type: 'linear',
      angle: 90,
      colorSpace: 'srgb',
      stops: [{ id: 'only-stop', color: '#000000', position: 0 }],
    })).toThrow()
  })
})
