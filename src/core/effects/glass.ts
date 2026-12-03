import type { EffectsConfig } from './types'
import { alphaColor } from './opacity'

export function toGlassCSS(definition: EffectsConfig['glass'][number]): string {
  const color = definition.bgColor
  const fallbackAlpha = Math.min(0.96, Math.max(definition.bgAlpha, 0.82))
  const inner = definition.highlight ? '  box-shadow: inset 0 1px 0 rgb(255 255 255 / 55%);\n' : ''
  const noise = definition.noise > 0 ? `  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='${definition.noise}'/%3E%3C/svg%3E");\n` : ''
  return `.glass-${definition.name} {\n  background: ${alphaColor(color, fallbackAlpha)};\n  border: 1px solid rgb(255 255 255 / ${Math.round(definition.borderAlpha * 100)}%);\n}\n\n@supports (backdrop-filter: blur(1px)) {\n  .glass-${definition.name} {\n  background: ${alphaColor(color, definition.bgAlpha)};\n  -webkit-backdrop-filter: blur(${definition.blur}px) saturate(${definition.saturate});\n  backdrop-filter: blur(${definition.blur}px) saturate(${definition.saturate});\n${inner}${noise}  }\n}\n\n@media (prefers-reduced-transparency: reduce) {\n  .glass-${definition.name} { background: ${alphaColor(color, fallbackAlpha)}; -webkit-backdrop-filter: none; backdrop-filter: none; }\n}`
}
