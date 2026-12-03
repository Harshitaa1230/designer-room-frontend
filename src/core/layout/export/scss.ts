import { buildSpacing } from '../spacing'
import type { LayoutConfig } from '../types'

export function layoutScss(config: LayoutConfig): string {
  const spacing = buildSpacing(config.spacing).map(({ name, px }) => `  '${name}': ${px}px,`).join('\n')
  const breakpoints = config.breakpoints.map(({ name, min }) => `  '${name}': ${min}px,`).join('\n')
  return `$space: (\n${spacing}\n);\n$breakpoints: (\n${breakpoints}\n);\n\n@function space($name) { @return map-get($space, $name); }\n@mixin breakpoint($name) { @media (min-width: map-get($breakpoints, $name)) { @content; } }`
}
