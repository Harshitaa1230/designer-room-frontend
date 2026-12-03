import { TypographyConfigSchema } from './schema'
import type { TypographyConfig } from './types'

export function validateTypographyConfig(input: unknown): TypographyConfig {
  const config = TypographyConfigSchema.parse(input)
  const stepMin = -config.scale.stepsDown
  const stepMax = config.scale.stepsUp
  const roles = Object.fromEntries(Object.entries(config.roles).map(([name, role]) => [name, {
    ...role,
    step: Math.min(stepMax, Math.max(stepMin, role.step)),
    lineHeight: role.lineHeight === undefined ? undefined : Math.min(2.5, Math.max(0.8, role.lineHeight)),
    letterSpacing: role.letterSpacing === undefined ? undefined : Math.min(0.2, Math.max(-0.2, role.letterSpacing)),
  }])) as TypographyConfig['roles']

  return { ...config, roles }
}

export function formatTypographyErrors(error: unknown): string[] {
  if (!(error instanceof Error) || !('issues' in error) || !Array.isArray(error.issues)) {
    return [error instanceof Error ? error.message : 'Typography configuration is invalid.']
  }
  return error.issues.map((issue: { path?: PropertyKey[]; message?: string }) => {
    const path = issue.path?.map(String).join('.')
    return path ? `${path}: ${issue.message ?? 'Invalid value'}` : issue.message ?? 'Invalid value'
  })
}
