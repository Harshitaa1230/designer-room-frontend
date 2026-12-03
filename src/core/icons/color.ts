import type { IconDef, IconStyle } from './types'

export function applyIconColor(icon: IconDef, style: IconStyle): IconDef {
  return { ...icon, nodes: icon.nodes.map((node) => {
    const attrs = { ...node.attrs }
    if (icon.style === 'fill') attrs.fill = style.color
    else attrs.stroke = style.color
    if (icon.style === 'duotone') { attrs.fill = style.secondaryColor; attrs.opacity = style.opacity }
    return { ...node, attrs }
  }) }
}
