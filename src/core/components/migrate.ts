import { ComponentSpecSchema } from './schema'
import { createDefaultComponentSpec } from './defaults'
import type { BaseComponentSpec } from './types'

export function migrateComponentSpec(input: unknown): BaseComponentSpec {
  if (!input || typeof input !== 'object') throw new TypeError('Component spec must be an object.')
  const data = input as Record<string, unknown>
  const version = typeof data.version === 'number' ? data.version : 0
  if (version > 1) throw new RangeError(`Component spec version ${version} is newer than this studio supports.`)
  return version === 1 ? ComponentSpecSchema.parse(input) as BaseComponentSpec : ComponentSpecSchema.parse({ ...createDefaultComponentSpec(), ...data, version: 1 }) as BaseComponentSpec
}
