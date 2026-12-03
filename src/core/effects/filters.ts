import type { EffectsConfig } from './types'

export type FilterChain = EffectsConfig['filters'][number]['chain']
export function toFilterCSS(chain: FilterChain): string {
  if (!chain.length) return 'none'
  return chain.map(({ fn, v }) => `${fn}(${fn === 'blur' ? `${v}px` : fn === 'hue-rotate' ? `${v}deg` : fn === 'opacity' ? `${v * 100}%` : v})`).join(' ')
}

export const FILTER_PRESETS: Record<string, FilterChain> = {
  none: [], vintage: [{ fn: 'sepia', v: 0.35 }, { fn: 'contrast', v: 0.9 }, { fn: 'saturate', v: 0.8 }],
  noir: [{ fn: 'grayscale', v: 1 }, { fn: 'contrast', v: 1.15 }], vivid: [{ fn: 'saturate', v: 1.35 }, { fn: 'contrast', v: 1.05 }],
  muted: [{ fn: 'saturate', v: 0.8 }, { fn: 'contrast', v: 1.05 }], warm: [{ fn: 'sepia', v: 0.2 }, { fn: 'saturate', v: 1.1 }], cool: [{ fn: 'hue-rotate', v: 12 }, { fn: 'saturate', v: 0.95 }],
}

export function reorderFilter<T>(items: T[], from: number, to: number): T[] {
  if (from < 0 || from >= items.length || to < 0 || to >= items.length) return [...items]
  const next = [...items]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}
