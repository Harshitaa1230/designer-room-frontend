import { resolveToken } from './tokens'
import type { BaseComponentSpec, ResolveContext, StyleBlock } from './types'

export function resolveStyle(spec: BaseComponentSpec, part: string, context: ResolveContext = {}, tokens: Record<string, string | number> = {}): StyleBlock {
  const definition = spec.styles[part]
  if (!definition) return {}
  const result: StyleBlock = { ...definition.base }
  const selected: Record<string, string | undefined> = { variant: context.variant ?? spec.defaults.variant, size: context.size ?? spec.defaults.size, tone: context.tone ?? spec.defaults.tone }
  for (const rule of definition.variantOverrides) {
    if (Object.entries(rule.when).every(([key, value]) => selected[key] === value)) Object.assign(result, rule.style)
  }
  if (selected.size && definition.sizeOverrides[selected.size]) Object.assign(result, definition.sizeOverrides[selected.size])
  if (context.state && context.state !== 'default' && definition.states[context.state]) Object.assign(result, definition.states[context.state])
  return Object.fromEntries(Object.entries(result).map(([key, value]) => [key, typeof value === 'string' ? resolveToken(value, tokens) : value]))
}
