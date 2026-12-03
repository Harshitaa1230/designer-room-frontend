import type { EffectsConfig } from '@/core/effects'

export function effectTokens(config: EffectsConfig): Record<string, string> {
  return {
    ...Object.fromEntries(config.radius.tokens.map(({ name, px }) => [name, `${px}px`])),
    ...Object.fromEntries(config.shadows.map(({ name }) => [name, `var(--${name})`])),
    'ring-primary': '0 0 0 3px rgb(99 102 241 / 40%)',
  }
}
