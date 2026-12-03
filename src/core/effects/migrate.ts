import { EffectsConfigSchema } from './schema'
import { createDefaultEffectsConfig } from './defaults'
import type { EffectsConfig } from './types'

export function migrateEffectsConfig(input: unknown): EffectsConfig {
  if (!input || typeof input !== 'object') throw new TypeError('Effects config must be an object.')
  const data = input as Record<string, unknown>
  const version = typeof data.version === 'number' ? data.version : 0
  if (version > 1) throw new RangeError(`Effects config version ${version} is newer than this studio supports.`)
  return version === 1 ? EffectsConfigSchema.parse(input) : EffectsConfigSchema.parse({ ...createDefaultEffectsConfig(), ...data, version: 1 })
}
