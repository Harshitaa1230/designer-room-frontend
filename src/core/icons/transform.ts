import type { IconDef } from './types'

export interface Bounds { x: number; y: number; width: number; height: number }
export function transformedIcon(icon: IconDef, rotate: number, flip: { h: boolean; v: boolean }): IconDef {
  const [x, y, width, height] = icon.viewBox.split(/[\s,]+/).map(Number)
  const transforms: string[] = []
  if (flip.h || flip.v) transforms.push(`translate(${flip.h ? 2 * x + width : 0} ${flip.v ? 2 * y + height : 0}) scale(${flip.h ? -1 : 1} ${flip.v ? -1 : 1})`)
  if (rotate) transforms.push(`rotate(${rotate} ${x + width / 2} ${y + height / 2})`)
  if (!transforms.length) return icon
  const group = { tag: 'g' as const, attrs: { transform: transforms.join(' ') } }
  return { ...icon, nodes: [group, ...icon.nodes] }
}

export function bbox(icon: IconDef): Bounds {
  const [x, y, width, height] = icon.viewBox.split(/[\s,]+/).map(Number)
  return { x, y, width, height }
}

export function centerInViewBox(icon: IconDef): IconDef { return { ...icon, viewBox: '0 0 24 24' } }
