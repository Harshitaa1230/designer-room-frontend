import type { SpacingMethod, SpacingToken } from './types'

export const SPACING_PRESETS = {
  '4pt': { base: 4, method: 'linear', ratio: 1.5 },
  '8pt': { base: 8, method: 'linear', ratio: 1.5 },
  tailwind: { base: 4, method: 'geometric', ratio: 2 },
  fibonacci: { base: 4, method: 'geometric', ratio: 1.618 },
} as const

const TSHIRT_NAMES = ['3xs', '2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl', '7xl', '8xl', '9xl']
export interface BuildSpacingOptions { base: number; method: SpacingMethod; ratio: number; steps: number; unit?: 'px' | 'rem'; tokens?: SpacingToken[] }
export interface SpacingStep extends SpacingToken { rem: number; output: number; unit: 'px' | 'rem' }

export function buildSpacing({ base, method, ratio, steps, unit = 'rem', tokens = [] }: BuildSpacingOptions): SpacingStep[] {
  if (!Number.isFinite(base) || base < 1) throw new RangeError('Spacing base must be at least 1px.')
  if (!Number.isInteger(steps) || steps < 1 || steps > 24) throw new RangeError('Spacing steps must be an integer from 1 to 24.')
  if (!Number.isFinite(ratio) || ratio < 1 || ratio > 4) throw new RangeError('Spacing ratio must be between 1 and 4.')
  const values = method === 'custom'
    ? tokens.slice(0, steps)
    : Array.from({ length: steps }, (_, index) => ({
      name: method === 'tshirt' ? `space-${TSHIRT_NAMES[index] ?? index + 1}` : `space-${index + 1}`,
      px: Number((method === 'linear' ? base * (index + 1) : base * ratio ** index).toFixed(3)),
    }))
  const usedNames = new Set<string>()
  return values.map((token, index) => {
    const fallbackName = `space-${index + 1}`
    const name = token.name.trim() || fallbackName
    if (usedNames.has(name)) throw new RangeError(`Spacing token name "${name}" is duplicated.`)
    usedNames.add(name)
    if (!Number.isFinite(token.px) || token.px < 0) throw new RangeError(`Spacing token "${name}" must have a non-negative size.`)
    return { name, px: token.px, rem: Number((token.px / 16).toFixed(5)), output: unit === 'rem' ? Number((token.px / 16).toFixed(5)) : token.px, unit }
  })
}
