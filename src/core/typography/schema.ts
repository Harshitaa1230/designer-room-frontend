import { z } from 'zod'
import { FONT_SLOTS, TYPOGRAPHY_ROLES } from './types'
import type { TypographyConfig } from './types'

const FontConfigSchema = z.object({
  family: z.string().min(1).max(160),
  source: z.enum(['google', 'system', 'uploaded']),
  weights: z.array(z.number().min(100).max(1000)).min(1),
  axes: z.record(z.string(), z.number().finite()),
})

const RoleConfigSchema = z.object({
  step: z.number().int().min(-12).max(12),
  font: z.enum(FONT_SLOTS),
  weight: z.number().min(100).max(1000),
  lineHeight: z.number().min(0.8).max(2.5).optional(),
  letterSpacing: z.number().min(-0.2).max(0.2).optional(),
  manualLineHeight: z.boolean().optional(),
  manualTracking: z.boolean().optional(),
  uppercase: z.boolean().optional(),
})

const FluidSchema = z.object({
  enabled: z.boolean(),
  minVw: z.number().min(240).max(4000),
  maxVw: z.number().min(320).max(6000),
  overrides: z.record(z.string(), z.object({
    minPx: z.number().min(1).max(512),
    maxPx: z.number().min(1).max(1280),
  })),
}).superRefine((fluid, context) => {
  if (fluid.maxVw <= fluid.minVw) {
    context.addIssue({ code: 'custom', path: ['maxVw'], message: 'Maximum viewport must be larger than minimum viewport.' })
  }
  for (const [step, value] of Object.entries(fluid.overrides)) {
    if (value.maxPx > value.minPx * 2.5) {
      context.addIssue({ code: 'custom', path: ['overrides', step, 'maxPx'], message: 'Fluid maximum cannot exceed 2.5 times its minimum.' })
    }
  }
})

export const TypographyConfigSchema = z.object({
  version: z.literal(1),
  fonts: z.object({
    heading: FontConfigSchema,
    body: FontConfigSchema,
    mono: FontConfigSchema,
  }),
  scale: z.object({
    base: z.number().min(12).max(256),
    ratio: z.number().min(1.05).max(2),
    stepsUp: z.number().int().min(1).max(12),
    stepsDown: z.number().int().min(1).max(12),
  }),
  fluid: FluidSchema,
  roles: z.object(Object.fromEntries(TYPOGRAPHY_ROLES.map((role) => [role, RoleConfigSchema])) as Record<(typeof TYPOGRAPHY_ROLES)[number], typeof RoleConfigSchema>),
  autoRules: z.object({ lineHeight: z.boolean(), letterSpacing: z.boolean() }),
}).strict() satisfies z.ZodType<TypographyConfig>

export type TypographyConfigInput = z.input<typeof TypographyConfigSchema>
