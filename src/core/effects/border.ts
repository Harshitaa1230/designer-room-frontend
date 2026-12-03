import type { BorderDef, BorderSide } from './types'

export function borderShorthand(side: BorderSide): string { return `${side.w}px ${side.style} ${side.color}` }

export function toBorderCSS(definition: BorderDef): string {
  const { top, right, bottom, left } = definition.sides
  if (definition.gradient) return `border: 1px solid transparent;\nbackground: linear-gradient(var(--surface), var(--surface)) padding-box, ${definition.gradient} border-box;`
  if (definition.linked && top && [right, bottom, left].every((side) => side && JSON.stringify(side) === JSON.stringify(top))) return `border: ${borderShorthand(top)};`
  return (['top', 'right', 'bottom', 'left'] as const).filter((side) => definition.sides[side]).map((side) => `border-${side}: ${borderShorthand(definition.sides[side]!)};`).join('\n')
}

export function toOutline(outline: NonNullable<BorderDef['outline']>): string {
  return `outline: ${outline.w}px solid ${outline.color};\noutline-offset: ${outline.offset}px;`
}

export function focusRing(outline: NonNullable<BorderDef['outline']>): string { return `:focus-visible { ${toOutline(outline).replace(/\n/g, ' ')} }` }

export function gradientBorder(gradient: string, width = 1, surface = 'transparent'): string {
  return `border: ${width}px solid transparent;\nbackground: linear-gradient(${surface}, ${surface}) padding-box, ${gradient} border-box;`
}
