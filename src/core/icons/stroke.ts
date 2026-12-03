import type { IconDef, IconStyle } from './types'

export function effectiveStrokeWidth(icon: IconDef, style: IconStyle): number {
  if (!style.absoluteStroke) return style.strokeWidth
  const [, , viewWidth] = icon.viewBox.split(/[\s,]+/).map(Number)
  return style.strokeWidth * (viewWidth / style.size)
}

export function applyStroke(icon: IconDef, style: IconStyle): IconDef {
  if (icon.style === 'fill') return icon
  const width = effectiveStrokeWidth(icon, style)
  return { ...icon, nodes: icon.nodes.map((node) => ({ ...node, attrs: { ...node.attrs, stroke: style.color, 'stroke-width': width, 'stroke-linecap': style.strokeLinecap, 'stroke-linejoin': style.strokeLinejoin } })) }
}
