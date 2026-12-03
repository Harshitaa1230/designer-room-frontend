import type { LayoutConfig } from './types'

export function createDefaultLayoutConfig(): LayoutConfig {
  const tokens = Array.from({ length: 12 }, (_, index) => ({ name: `space-${index + 1}`, px: Number((4 * 1.5 ** index).toFixed(2)) }))
  return {
    id: 'layout_local', name: 'Product UI System', version: 1,
    spacing: { base: 4, method: 'geometric', ratio: 1.5, steps: 12, unit: 'rem', fluid: { enabled: false, minVw: 360, maxVw: 1440, minScale: 0.875, maxScale: 1.125 }, tokens },
    breakpoints: [{ name: 'sm', min: 640 }, { name: 'md', min: 768 }, { name: 'lg', min: 1024 }, { name: 'xl', min: 1280 }],
    containers: [{ name: 'content', max: 1200, padding: 'space-6', centered: true }],
    grid: { columns: { base: 4, md: 8, lg: 12 }, gutter: { base: 'space-4', lg: 'space-6' }, margin: { base: 'space-4', lg: 'space-8' }, alignment: 'center' },
    boxPresets: [{ name: 'card', padding: ['space-6'], margin: ['0'] }],
  }
}
