import { z } from 'zod'

const allowedTags = ['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'g'] as const
export const IconNodeSchema = z.object({ tag: z.enum(allowedTags), attrs: z.record(z.string(), z.union([z.string(), z.number()])) })
export const IconDefSchema = z.object({
  id: z.string().min(1).max(160), name: z.string().min(1).max(100), set: z.string().min(1).max(60), license: z.string().min(1).max(60),
  viewBox: z.string().regex(/^-?\d+(?:\.\d+)?\s+-?\d+(?:\.\d+)?\s+\d+(?:\.\d+)?\s+\d+(?:\.\d+)?$/),
  nodes: z.array(IconNodeSchema).min(1).max(256), tags: z.array(z.string().max(40)).max(30), category: z.string().min(1).max(60), style: z.enum(['stroke', 'fill', 'duotone']),
}).strict()
export const IconStyleSchema = z.object({
  size: z.number().min(8).max(512), unit: z.enum(['px', 'rem', 'em']), strokeWidth: z.number().min(0.25).max(4),
  strokeLinecap: z.enum(['round', 'square', 'butt']), strokeLinejoin: z.enum(['round', 'miter', 'bevel']), absoluteStroke: z.boolean(),
  fill: z.string().max(100), color: z.string().max(100), secondaryColor: z.string().max(100), opacity: z.number().min(0).max(1),
  rotate: z.number().min(-3600).max(3600), flip: z.object({ h: z.boolean(), v: z.boolean() }),
}).strict()
export const IconDocumentSchema = z.object({ icon: IconDefSchema, style: IconStyleSchema, version: z.literal(1) }).strict()
export const IconCollectionSchema = z.object({ id: z.string().min(1), name: z.string().min(1).max(120), iconIds: z.array(z.string()).max(5000), version: z.literal(1) }).strict()
export const IconDefaultsSchema = z.object({ size: z.number().min(8).max(512), strokeWidth: z.number().min(0.25).max(4), strokeLinecap: z.enum(['round', 'square', 'butt']), color: z.string().max(100) }).strict()
