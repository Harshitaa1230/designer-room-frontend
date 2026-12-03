import { LayoutConfigSchema } from './schema'
import type { LayoutConfig } from './types'

export function validateLayoutConfig(input: unknown): LayoutConfig {
  return LayoutConfigSchema.parse(input)
}

export function formatLayoutErrors(error: unknown): string[] {
  if (!(error instanceof Error) || !('issues' in error) || !Array.isArray(error.issues)) return [error instanceof Error ? error.message : 'Layout configuration is invalid.']
  return error.issues.map((issue: { path?: PropertyKey[]; message?: string }) => `${issue.path?.map(String).join('.') || 'config'}: ${issue.message ?? 'Invalid value'}`)
}
