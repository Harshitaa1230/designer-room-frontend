import { ComponentSpecSchema } from './schema'
import { unresolvedTokenRefs } from './tokens'
import type { BaseComponentSpec } from './types'

export function validateComponentSpec(input: unknown, tokens: Record<string, string | number> = {}): BaseComponentSpec {
  const spec = ComponentSpecSchema.parse(input) as BaseComponentSpec
  const errors = unresolvedTokenRefs(spec.styles, tokens)
  for (const [key, values] of Object.entries(spec.variants)) if (!values.includes(spec.defaults[key])) errors.push(`defaults.${key}: value "${spec.defaults[key]}" is not a declared variant.`)
  if (errors.length) throw new Error(errors.join('\n'))
  return spec
}
