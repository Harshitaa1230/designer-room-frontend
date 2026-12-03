import { IconDefSchema } from './schema'
import type { IconDef, IconNode } from './types'

function round(value: string | number): string | number {
  if (typeof value === 'number') return Number(value.toFixed(3))
  if (!/^-?\d+(?:\.\d+)?$/.test(value)) return value
  return Number(Number(value).toFixed(3))
}

export function normalizeIcon(icon: IconDef): IconDef {
  const nodes: IconNode[] = icon.nodes.map((node) => {
    const attrs: Record<string, string | number> = {}
    for (const [key, raw] of Object.entries(node.attrs)) {
      if (key === 'key' || raw === '' || raw === null) continue
      const value = key === 'stroke' || key === 'fill' ? raw === 'none' ? 'none' : 'currentColor' : round(raw)
      attrs[key] = value
    }
    return { tag: node.tag, attrs }
  })
  const normalized = { ...icon, viewBox: icon.viewBox || '0 0 24 24', nodes }
  return IconDefSchema.parse(normalized)
}

export function detectIconStyle(icon: IconDef): IconDef['style'] {
  const stroke = icon.nodes.some(({ attrs }) => attrs.stroke && attrs.stroke !== 'none')
  const fill = icon.nodes.some(({ attrs }) => attrs.fill && attrs.fill !== 'none')
  return stroke && fill ? 'duotone' : fill ? 'fill' : 'stroke'
}
