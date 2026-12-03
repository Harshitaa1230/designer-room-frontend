import type { EffectsConfig } from '../types'
import { toBoxShadow } from '../shadow'

export function effectsTailwind(config: EffectsConfig): string {
  const radii = config.radius.tokens.map(({ name, px }) => `        '${name.replace('radius-', '')}': '${px}px',`).join('\n')
  const shadows = config.shadows.map(({ name, layers }) => `        '${name.replace('shadow-', '')}': '${toBoxShadow(layers)}',`).join('\n')
  const opacity = config.opacity.tokens.map((value, index) => `        '${index}': '${value}',`).join('\n')
  const blur = [...new Set(config.glass.map((item) => item.blur))].map((value) => `        '${value}': '${value}px',`).join('\n')
  const glass = config.glass.map((item) => `.glass-${item.name} { @apply rounded-lg; backdrop-filter: blur(${item.blur}px) saturate(${item.saturate}); }`).join('\n')
  return `// Add to theme.extend\n{\n  borderRadius: {\n${radii}\n  },\n  boxShadow: {\n${shadows}\n  },\n  opacity: {\n${opacity}\n  },\n  backdropBlur: {\n${blur}\n  },\n}\n\n@layer components {\n${glass}\n}`
}
