import { flexToCSS, flexToTailwind } from '../flex'
import { gridToCSS } from '../cssgrid'
import type { FlexSnippet, GridSnippet } from '../types'

export function exportLayoutSnippet(snippet: FlexSnippet | GridSnippet, kind: 'flex' | 'grid', format: 'css' | 'tailwind' | 'react'): string {
  if (kind === 'flex') {
    const flex = snippet as FlexSnippet
    if (format === 'css') return flexToCSS(flex)
    if (format === 'tailwind') return flexToTailwind(flex)
    return `<div style={{ display: 'flex', flexDirection: '${flex.container.direction}', gap: '${flex.container.gap}' }}>\n  {/* layout items */}\n</div>`
  }
  const grid = snippet as GridSnippet
  if (format === 'css') return gridToCSS(grid)
  if (format === 'tailwind') return `grid grid-cols-${grid.columns.length} gap-[${grid.gap}]`
  return `<div style={{ display: 'grid', gridTemplateColumns: '${grid.columns.join(' ')}', gap: '${grid.gap}' }}>\n  {/* layout items */}\n</div>`
}
