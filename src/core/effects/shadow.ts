import type { ShadowLayer } from './types'

function colorWithAlpha(color: string, alpha: number): string {
  const hex = color.replace('#', '').slice(0, 6)
  const value = Number.parseInt(hex, 16)
  if (!Number.isFinite(value)) return `rgb(0 0 0 / ${Math.round(alpha * 100)}%)`
  const r = (value >> 16) & 255, g = (value >> 8) & 255, b = value & 255
  return `rgb(${r} ${g} ${b} / ${Math.round(alpha * 100)}%)`
}

export function toBoxShadow(layers: ShadowLayer[]): string {
  if (!layers.length) return 'none'
  return layers.map((layer) => `${layer.inset ? 'inset ' : ''}${layer.x}px ${layer.y}px ${layer.blur}px ${layer.spread}px ${colorWithAlpha(layer.color, layer.alpha)}`).join(', ')
}

export function toDropShadow(layer: ShadowLayer): string { return `drop-shadow(${layer.x}px ${layer.y}px ${layer.blur}px ${colorWithAlpha(layer.color, layer.alpha)})` }
export function toTextShadow(layer: ShadowLayer): string { return `${layer.x}px ${layer.y}px ${layer.blur}px ${colorWithAlpha(layer.color, layer.alpha)}` }

export function shadowFromValue(y: number, color = '#28231E', alpha = 0.12): ShadowLayer[] {
  return [
    { x: 0, y: Math.max(1, y * 0.25), blur: Math.max(2, y * 0.75), spread: 0, color, alpha: alpha * 0.6, inset: false },
    { x: 0, y, blur: Math.max(4, y * 2.5), spread: -Math.max(1, y * 0.25), color, alpha, inset: false },
    { x: 0, y: y * 1.5, blur: y * 4, spread: -y * 0.5, color, alpha: alpha * 0.5, inset: false },
  ]
}
