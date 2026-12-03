import type { EffectsConfig } from '../types'

export function effectsTokens(config: EffectsConfig): string {
  return JSON.stringify({
    $schema: 'https://design-tokens.github.io/community-group/format/',
    radius: Object.fromEntries(config.radius.tokens.map(({ name, px }) => [name.replace(/^radius-/, ''), { $type: 'dimension', $value: `${px}px` }])),
    shadow: Object.fromEntries(config.shadows.map(({ name, layers }) => [name.replace(/^shadow-/, ''), { $type: 'shadow', $value: layers.map((layer) => ({ color: layer.color, offsetX: `${layer.x}px`, offsetY: `${layer.y}px`, blur: `${layer.blur}px`, spread: `${layer.spread}px`, inset: layer.inset })) }])),
    opacity: Object.fromEntries(config.opacity.tokens.map((value, index) => [String(index), { $type: 'number', $value: value }])),
  }, null, 2)
}
