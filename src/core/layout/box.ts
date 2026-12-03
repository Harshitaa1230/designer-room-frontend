export type BoxSides = [top: number, right: number, bottom: number, left: number]

export function toShorthand([top, right, bottom, left]: BoxSides): string {
  const values = [top, right, bottom, left].map((value) => `${value}px`)
  if (top === right && top === bottom && top === left) return values[0]
  if (top === bottom && right === left) return `${values[0]} ${values[1]}`
  if (right === left) return `${values[0]} ${values[1]} ${values[2]}`
  return values.join(' ')
}

export function toLogical(property: 'margin' | 'padding', [top, right, bottom, left]: BoxSides): string {
  return `${property}-block: ${top}px ${bottom}px;\n${property}-inline: ${left}px ${right}px;`
}

export function detectCollapse(marginA: BoxSides, marginB: BoxSides): boolean {
  return marginA[2] > 0 && marginB[0] > 0
}
