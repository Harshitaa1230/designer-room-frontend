import { z } from 'zod'
import type { Gradient } from './types'

export const ColorSpaceSchema = z.enum(['srgb', 'oklch'])

export const GradientTypeSchema = z.enum([
  'linear',
  'radial',
  'repeating-linear',
  'repeating-radial',
])

export const EasingSchema = z.enum(['linear', 'ease-in', 'ease-out', 'ease-in-out'])

export const StopSchema = z.object({
  id: z.string().min(1),
  color: z.string().min(1),
  position: z.number().min(0).max(100),
  alpha: z.number().min(0).max(1).optional(),
  token: z.string().min(1).optional(),
  locked: z.boolean().optional(),
})

export const HintSchema = z.object({
  id: z.string().min(1),
  leftStopId: z.string().min(1),
  rightStopId: z.string().min(1),
  position: z.number().min(0).max(100),
})

export const GradientSourceSchema = z.object({
  paletteId: z.string().min(1),
  linked: z.boolean(),
  mode: z.enum(['ordered', 'lightness', 'hue', 'smooth', 'harmonic', 'shuffle']).optional(),
  includeShades: z.boolean().optional(),
  includeSemantic: z.boolean().optional(),
  intermediateStops: z.number().int().min(0).max(16).optional(),
  seed: z.number().int().optional(),
})

export const GradientSchema = z.object({
  version: z.literal(1),
  id: z.string().min(1),
  name: z.string().min(1).max(100),
  type: GradientTypeSchema,
  angle: z.number().min(0).max(360),
  colorSpace: ColorSpaceSchema,
  stops: z.array(StopSchema).min(2),
  hints: z.array(HintSchema).optional(),
  easing: EasingSchema.optional(),
  source: GradientSourceSchema.optional(),
}) satisfies z.ZodType<Gradient>

export type GradientInput = z.input<typeof GradientSchema>
export type ParsedGradient = z.output<typeof GradientSchema>
