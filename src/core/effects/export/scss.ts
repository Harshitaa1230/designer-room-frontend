import type { EffectsConfig } from '../types'
import { toBoxShadow } from '../shadow'

export function effectsScss(config: EffectsConfig): string {
  const radius = config.radius.tokens.map(({ name, px }) => `  '${name}': ${px}px,`).join('\n')
  const shadows = config.shadows.map(({ name, layers }) => `  '${name}': ${toBoxShadow(layers)},`).join('\n')
  return `$radius: (\n${radius}\n);\n$shadows: (\n${shadows}\n);\n\n@function shadow($name) { @return map-get($shadows, $name); }\n@mixin elevation($level) { box-shadow: var(--elevation-#{$level}); }`
}
