import type { GridConfig } from './types'

export function columnWidth(containerPx: number, columns: number, gutterPx: number, marginPx = 0): number {
  if (![containerPx, columns, gutterPx, marginPx].every(Number.isFinite) || columns < 1) throw new RangeError('Grid dimensions must be finite and columns must be positive.')
  return (containerPx - 2 * marginPx - (columns - 1) * gutterPx) / columns
}

export function toGridCSS(config: GridConfig, breakpoint: 'base' | 'md' | 'lg' = 'lg'): string {
  const columns = config.columns[breakpoint]
  const gutter = breakpoint === 'lg' ? config.gutter.lg : config.gutter.base
  const margin = breakpoint === 'lg' ? config.margin.lg : config.margin.base
  return `display: grid;\ngrid-template-columns: repeat(${columns}, minmax(0, 1fr));\ngap: ${gutter};\npadding-inline: ${margin};`
}

export function gridOverlayGeometry(width: number, columns: number, gutter: number, margin: number) {
  const colWidth = columnWidth(width, columns, gutter, margin)
  return Array.from({ length: columns }, (_, index) => ({ x: margin + index * (colWidth + gutter), width: colWidth }))
}
