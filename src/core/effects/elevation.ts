import { toBoxShadow } from './shadow'
import type { EffectsConfig, ShadowLayer } from './types'

export interface ElevationLevel { level: number; layers: ShadowLayer[]; css: string; overlayAlpha: number }

export function buildElevation(config: EffectsConfig['elevation']): ElevationLevel[] {
  return Array.from({ length: config.levels }, (_, level) => {
    const growth = level
    const angle = (config.lightAngle * Math.PI) / 180
    const y = Math.max(1, 2 * config.intensity * 1.45 ** growth)
    const layers: ShadowLayer[] = [
      { x: Math.cos(angle) * y * 0.35, y: Math.sin(angle) * y * 0.35, blur: y * 3, spread: -y * 0.15, color: config.tint, alpha: Math.min(0.45, 0.025 + growth * 0.012), inset: false },
      { x: Math.cos(angle) * y, y: Math.sin(angle) * y, blur: y * 2, spread: -y * 0.25, color: config.tint, alpha: Math.min(0.5, 0.06 + growth * 0.025), inset: false },
      { x: 0, y: y * 0.35, blur: y * 0.6, spread: -y * 0.2, color: config.tint, alpha: Math.min(0.55, 0.12 + growth * 0.035), inset: false },
    ].slice(0, config.layersPerLevel)
    return { level, layers, css: config.dark.mode === 'shadow' ? toBoxShadow(layers.map((layer) => ({ ...layer, alpha: Math.min(1, layer.alpha * 1.5) }))) : toBoxShadow(layers), overlayAlpha: config.dark.overlayAlpha[level] ?? (level / Math.max(1, config.levels - 1)) * 0.14 }
  })
}
