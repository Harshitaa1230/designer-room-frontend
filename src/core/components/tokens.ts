import type { DesignSystemRef } from './types'

export function resolveToken(value: string | number | boolean | null, tokens: Record<string, string | number> = {}): string | number | boolean | null {
  if (typeof value !== 'string') return value
  return tokens[value] ?? value
}

export function unresolvedTokenRefs(value: unknown, tokens: Record<string, string | number>, path = ''): string[] {
  if (typeof value === 'string' && /^(color|space|radius|shadow|text|font|ring|opacity)\./.test(value) && !(value in tokens)) return [path ? `${path}: ${value}` : value]
  if (!value || typeof value !== 'object') return []
  return Object.entries(value).flatMap(([key, child]) => unresolvedTokenRefs(child, tokens, path ? `${path}.${key}` : key))
}

export function createDesignSystemRef(ref: string, tokens: Record<string, string | number>): DesignSystemRef { return { ref, tokens: { ...tokens } } }
