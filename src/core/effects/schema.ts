import { z } from 'zod'

const Color = z.string().regex(/^#[\da-f]{6}$/i, 'Use a six digit hex color.')
const Alpha = z.number().min(0).max(1)
const BorderSide = z.object({ w: z.number().min(0).max(64), style: z.enum(['solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'none']), color: Color })
export const ShadowLayerSchema = z.object({ x: z.number().min(-256).max(256), y: z.number().min(-256).max(256), blur: z.number().min(0).max(512), spread: z.number().min(-256).max(256), color: Color, alpha: Alpha, inset: z.boolean() })
export const EffectsConfigSchema = z.object({
  id: z.string().min(1), name: z.string().min(1).max(120), version: z.literal(1),
  radius: z.object({ tokens: z.array(z.object({ name: z.string().min(1), px: z.number().min(0).max(2048) })).max(48), presets: z.array(z.object({ name: z.string().min(1), corners: z.object({ tl: z.number().min(0), tr: z.number().min(0), br: z.number().min(0), bl: z.number().min(0) }), elliptical: z.object({ horizontal: z.array(z.number()), vertical: z.array(z.number()) }).nullable() })).max(48) }),
  borders: z.array(z.object({ name: z.string(), sides: z.object({ top: BorderSide.nullable(), right: BorderSide.nullable(), bottom: BorderSide.nullable(), left: BorderSide.nullable() }), linked: z.boolean(), outline: z.object({ w: z.number().min(0), offset: z.number(), color: Color }).nullable(), gradient: z.string().nullable() })).max(48),
  shadows: z.array(z.object({ name: z.string(), layers: z.array(ShadowLayerSchema).max(8) })).max(48),
  elevation: z.object({ levels: z.number().int().min(1).max(24), lightAngle: z.number().min(0).max(360), intensity: z.number().min(0).max(4), layersPerLevel: z.number().int().min(1).max(3), tint: Color, dark: z.object({ mode: z.enum(['overlay', 'shadow']), overlayAlpha: z.array(Alpha).max(24) }) }),
  glass: z.array(z.object({ name: z.string(), blur: z.number().min(0).max(128), saturate: z.number().min(0).max(4), bgColor: Color, bgAlpha: Alpha, borderAlpha: Alpha, noise: Alpha, highlight: z.boolean() })).max(48),
  opacity: z.object({ tokens: z.array(Alpha).max(48) }),
  filters: z.array(z.object({ name: z.string(), chain: z.array(z.object({ fn: z.enum(['blur', 'brightness', 'contrast', 'grayscale', 'hue-rotate', 'invert', 'opacity', 'saturate', 'sepia']), v: z.number().min(-360).max(512) })).max(12) })).max(48),
}).strict()
