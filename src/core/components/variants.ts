import type { BaseComponentSpec } from './types'

export function expandVariants(spec: BaseComponentSpec): Array<Record<string, string>> {
  const entries = Object.entries(spec.variants)
  return entries.reduce<Array<Record<string, string>>>((rows, [key, values]) => rows.flatMap((row) => values.map((value) => ({ ...row, [key]: value }))), [{}])
}
