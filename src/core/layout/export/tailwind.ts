import { buildSpacing } from '../spacing'
import type { LayoutConfig } from '../types'

export function layoutTailwind(config: LayoutConfig): string {
  const spacing = buildSpacing(config.spacing).map(({ name, px }) => `        '${name.replace('space-', '')}': '${(px / 16).toFixed(4)}rem',`).join('\n')
  const screens = config.breakpoints.map(({ name, min }) => `        ${name}: '${min}px',`).join('\n')
  const columns = [config.grid.columns.base, config.grid.columns.md, config.grid.columns.lg].map((n) => `        '${n}': 'repeat(${n}, minmax(0, 1fr))',`).join('\n')
  return `// Add to theme.extend in tailwind.config.js\n{\n  spacing: {\n${spacing}\n  },\n  screens: {\n${screens}\n  },\n  gridTemplateColumns: {\n${columns}\n  },\n}`
}
