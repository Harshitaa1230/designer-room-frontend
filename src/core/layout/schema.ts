import { z } from 'zod'

export const SpacingTokenSchema = z.object({ name: z.string().min(1).max(60), px: z.number().min(0).max(4096) })
export const SpacingConfigSchema = z.object({
  base: z.number().min(1).max(256),
  method: z.enum(['geometric', 'linear', 'tshirt', 'custom']),
  ratio: z.number().min(1).max(4),
  steps: z.number().int().min(1).max(24),
  unit: z.enum(['px', 'rem']),
  fluid: z.object({ enabled: z.boolean(), minVw: z.number().min(240), maxVw: z.number().max(6000), minScale: z.number().min(0.1).max(2.5), maxScale: z.number().min(0.1).max(2.5) }),
  tokens: z.array(SpacingTokenSchema).max(24),
})
export const BreakpointSchema = z.object({ name: z.string().min(1).max(32), min: z.number().min(0).max(10000) })
export const ContainerSchema = z.object({ name: z.string().min(1).max(48), max: z.number().min(1).max(10000), padding: z.string().min(1), centered: z.boolean(), appliesAt: z.string().optional(), ch: z.number().min(20).max(120).optional() })
export const GridSchema = z.object({
  columns: z.object({ base: z.number().int().min(1).max(24), md: z.number().int().min(1).max(24), lg: z.number().int().min(1).max(24) }),
  gutter: z.object({ base: z.string(), lg: z.string() }), margin: z.object({ base: z.string(), lg: z.string() }),
  alignment: z.enum(['start', 'center', 'stretch']).optional(),
})
export const BoxPresetSchema = z.object({ name: z.string().min(1), padding: z.array(z.string()).min(1).max(4), margin: z.array(z.string()).min(1).max(4) })
export const LayoutConfigSchema = z.object({
  id: z.string().min(1), name: z.string().min(1).max(120), spacing: SpacingConfigSchema,
  breakpoints: z.array(BreakpointSchema).min(1).max(12), containers: z.array(ContainerSchema).max(30), grid: GridSchema,
  boxPresets: z.array(BoxPresetSchema).max(40), version: z.literal(1),
}).superRefine((config, context) => {
  const names = new Set<string>()
  config.breakpoints.forEach((bp, index) => {
    if (names.has(bp.name)) context.addIssue({ code: 'custom', path: ['breakpoints', index, 'name'], message: 'Breakpoint names must be unique.' })
    names.add(bp.name)
    if (index > 0 && bp.min <= config.breakpoints[index - 1].min) context.addIssue({ code: 'custom', path: ['breakpoints', index, 'min'], message: 'Breakpoints must be sorted by increasing minimum width.' })
  })
  if (config.spacing.fluid.maxVw <= config.spacing.fluid.minVw) context.addIssue({ code: 'custom', path: ['spacing', 'fluid', 'maxVw'], message: 'Maximum viewport must exceed minimum viewport.' })
  if (config.spacing.fluid.maxScale > config.spacing.fluid.minScale * 2.5) context.addIssue({ code: 'custom', path: ['spacing', 'fluid', 'maxScale'], message: 'Fluid maximum scale cannot exceed 2.5 times its minimum.' })
  const tokens = new Set<string>()
  config.spacing.tokens.forEach((token, index) => {
    if (tokens.has(token.name)) context.addIssue({ code: 'custom', path: ['spacing', 'tokens', index, 'name'], message: 'Spacing token names must be unique.' })
    tokens.add(token.name)
  })
  config.containers.forEach((container, index) => {
    const breakpoint = config.breakpoints.find((item) => item.name === container.appliesAt)
    if (breakpoint && container.max < breakpoint.min) context.addIssue({ code: 'custom', path: ['containers', index, 'max'], message: 'Container maximum must be at least its applicable breakpoint width.' })
  })
})
