import { LayoutConfigSchema } from './schema'
import { createDefaultLayoutConfig } from './defaults'
import type { LayoutConfig } from './types'

export function migrateLayoutConfig(input: unknown): LayoutConfig {
  if (!input || typeof input !== 'object') throw new TypeError('Layout config must be an object.')
  const current = input as Record<string, unknown>
  const version = typeof current.version === 'number' ? current.version : 0
  if (version > 1) throw new RangeError(`Layout config version ${version} is newer than this studio supports.`)
  if (version === 1) return LayoutConfigSchema.parse(input)
  const defaults = createDefaultLayoutConfig()
  return LayoutConfigSchema.parse({ ...defaults, ...current, version: 1 })
}
