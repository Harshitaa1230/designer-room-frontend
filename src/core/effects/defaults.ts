import type { EffectsConfig } from './types'

export function createDefaultEffectsConfig(): EffectsConfig {
  return {
    id: 'fx_local', name: 'Soft Product UI', version: 1,
    radius: { tokens: [{ name: 'radius-sm', px: 4 }, { name: 'radius-md', px: 8 }, { name: 'radius-lg', px: 12 }, { name: 'radius-xl', px: 20 }], presets: [{ name: 'card', corners: { tl: 12, tr: 12, br: 12, bl: 12 }, elliptical: null }] },
    borders: [{ name: 'card-border', sides: { top: { w: 1, style: 'solid', color: '#E5E7EB' }, right: null, bottom: null, left: null }, linked: true, outline: { w: 2, offset: 2, color: '#6366F1' }, gradient: null }],
    shadows: [{ name: 'shadow-md', layers: [{ x: 0, y: 4, blur: 12, spread: -2, color: '#0F172A', alpha: 0.12, inset: false }] }],
    elevation: { levels: 6, lightAngle: 90, intensity: 1, layersPerLevel: 3, tint: '#0F172A', dark: { mode: 'overlay', overlayAlpha: [0, 0.05, 0.08, 0.11, 0.12, 0.14] } },
    glass: [{ name: 'frosted', blur: 16, saturate: 1.4, bgColor: '#FFFFFF', bgAlpha: 0.18, borderAlpha: 0.35, noise: 0.04, highlight: true }],
    opacity: { tokens: [0, 0.05, 0.1, 0.25, 0.5, 0.75, 1] },
    filters: [{ name: 'muted', chain: [{ fn: 'saturate', v: 0.8 }, { fn: 'contrast', v: 1.05 }] }],
  }
}
