import { toBorderCSS, toOutline } from '../border'
import { toGlassCSS } from '../glass'
import { toBoxShadow } from '../shadow'
import type { EffectsConfig } from '../types'

export function effectsCss(config: EffectsConfig): string {
  const radius = config.radius.tokens.map(({ name, px }) => `  --${name}: ${px}px;`)
  const shadows = config.shadows.map(({ name, layers }) => `  --${name}: ${toBoxShadow(layers)};`)
  const elevation = config.elevation.dark.mode === 'shadow'
    ? Array.from({ length: config.elevation.levels }, (_, level) => `  --elevation-${level}: ${toBoxShadow([{ x: 0, y: level * 2, blur: level * 6, spread: 0, color: config.elevation.tint, alpha: Math.min(0.7, 0.08 + level * 0.07), inset: false }])};`)
    : config.elevation.dark.overlayAlpha.map((alpha, level) => `  --elevation-${level}-overlay: rgb(255 255 255 / ${Math.round(alpha * 100)}%);`)
  const opacity = config.opacity.tokens.map((value, index) => `  --opacity-${index}: ${value};`)
  const borders = config.borders.map((border) => `.${border.name} {\n${toBorderCSS(border).split('\n').map((line) => `  ${line}`).join('\n')}\n${border.outline ? `  ${toOutline(border.outline).replace(/\n/g, '\n  ')}\n` : ''}}`).join('\n\n')
  const glass = config.glass.map(toGlassCSS).join('\n\n')
  const filters = config.filters.map(({ name, chain }) => `.${name} { filter: ${chain.map(({ fn, v }) => `${fn}(${fn === 'blur' ? `${v}px` : fn === 'hue-rotate' ? `${v}deg` : fn === 'opacity' ? `${v * 100}%` : v})`).join(' ')}; }`).join('\n')
  return `:root {\n${[...radius, ...shadows, ...elevation, ...opacity].join('\n')}\n}\n\n${borders}\n\n${glass}\n\n${filters}\n`
}
