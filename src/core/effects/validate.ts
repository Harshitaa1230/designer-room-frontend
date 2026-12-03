import { EffectsConfigSchema } from './schema'
import type { EffectsConfig } from './types'

export function validateEffectsConfig(input: unknown): EffectsConfig { return EffectsConfigSchema.parse(input) }
export function formatEffectsErrors(error: unknown): string[] {
  if (!(error instanceof Error) || !('issues' in error) || !Array.isArray(error.issues)) return [error instanceof Error ? error.message : 'Effects configuration is invalid.']
  return error.issues.map((issue: { path?: PropertyKey[]; message?: string }) => `${issue.path?.map(String).join('.') || 'config'}: ${issue.message ?? 'Invalid value'}`)
}
