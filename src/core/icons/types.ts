export type IconStyleKind = 'stroke' | 'fill' | 'duotone'
export type IconTag = 'path' | 'circle' | 'rect' | 'line' | 'polyline' | 'polygon' | 'ellipse' | 'g'
export interface IconNode { tag: IconTag; attrs: Record<string, string | number> }
export interface IconDef { id: string; name: string; set: string; license: string; viewBox: string; nodes: IconNode[]; tags: string[]; category: string; style: IconStyleKind }
export interface IconStyle {
  size: number; unit: 'px' | 'rem' | 'em'; strokeWidth: number; strokeLinecap: 'round' | 'square' | 'butt'; strokeLinejoin: 'round' | 'miter' | 'bevel';
  absoluteStroke: boolean; fill: string; color: string; secondaryColor: string; opacity: number; rotate: number; flip: { h: boolean; v: boolean }
}
export interface IconDocument { icon: IconDef; style: IconStyle; version: 1 }
export interface IconCollection { id: string; name: string; iconIds: string[]; version: 1 }
export interface IconDefaults { size: number; strokeWidth: number; strokeLinecap: IconStyle['strokeLinecap']; color: string }
export interface IconSearchFilters { set?: string; style?: IconStyleKind; category?: string; license?: string }
