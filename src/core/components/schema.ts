import { z } from 'zod'
import { COMPONENT_KINDS } from './types'

const StyleBlockSchema = z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()]))
const PartSchema = z.object({
  base: StyleBlockSchema,
  states: z.record(z.string(), StyleBlockSchema).default({}),
  variantOverrides: z.array(z.object({ when: z.record(z.string(), z.string()), style: StyleBlockSchema })).default([]),
  sizeOverrides: z.record(z.string(), StyleBlockSchema).default({}),
})
export const BaseComponentSpecSchema = z.object({
  id: z.string().min(1), name: z.string().min(1).max(120), kind: z.enum(COMPONENT_KINDS), version: z.literal(1),
  tokens: z.object({ ref: z.string().min(1) }), anatomy: z.array(z.string().min(1)).min(1),
  variants: z.record(z.string(), z.array(z.string().min(1)).min(1)), defaults: z.record(z.string(), z.string()),
  styles: z.record(z.string(), PartSchema).refine((styles) => Boolean(styles.root), 'Component styles must include a root part.'),
  props: z.array(z.object({ name: z.string().min(1), type: z.enum(['boolean', 'string', 'number']), default: z.union([z.string(), z.number(), z.boolean(), z.null()]).optional() })).default([]),
  a11y: z.object({ role: z.string().min(1), keyboard: z.array(z.string()), minTarget: z.number().min(1).max(512) }),
  content: z.record(z.string(), z.string()).default({}),
}).strict()

export const ComponentSpecSchema = z.discriminatedUnion('kind', [
  BaseComponentSpecSchema.extend({ kind: z.literal('button') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('input') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('form') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('card') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('modal') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('dropdown') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('navbar') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('sidebar') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('tabs') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('accordion') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('tooltip') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('toast') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('table') }),
  BaseComponentSpecSchema.extend({ kind: z.literal('pagination') }),
])
