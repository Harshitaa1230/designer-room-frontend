import { TypographyConfigSchema } from './schema'
import type { TypographyConfig } from './types'

export function migrateTypographyConfig(input: unknown): TypographyConfig {
  if (!input || typeof input !== 'object') throw new TypeError('Typography config must be an object.')
  const candidate = input as Record<string, unknown>
  const version = typeof candidate.version === 'number' ? candidate.version : 0
  if (version > 1) throw new RangeError(`Typography config version ${version} is newer than this studio supports.`)
  if (version === 1) return TypographyConfigSchema.parse(input)

  const migrated = {
    ...candidate,
    version: 1,
    autoRules: candidate.autoRules ?? { lineHeight: true, letterSpacing: true },
  }
  return TypographyConfigSchema.parse(migrated)
}
