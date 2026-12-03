import { fluidSpace } from '../fluidSpace'
import { toContainerCSS } from '../container'
import { toGridCSS } from '../grid'
import { buildSpacing } from '../spacing'
import type { LayoutConfig } from '../types'

export function layoutCss(config: LayoutConfig): string {
  const spacing = buildSpacing(config.spacing)
  const vars = spacing.map(({ name, px }) => `  --${name}: ${config.spacing.fluid.enabled ? fluidSpace(px * config.spacing.fluid.minScale, px * config.spacing.fluid.maxScale, config.spacing.fluid.minVw, config.spacing.fluid.maxVw) : `${(px / 16).toFixed(4)}rem`};`)
  const breakpoints = config.breakpoints.map((bp) => `  --bp-${bp.name}: ${bp.min}px;`)
  const containers = config.containers.map((item) => toContainerCSS(item, Object.fromEntries(spacing.map(({ name }) => [name, `var(--${name})`])))).join('\n\n')
  const grid = `.layout-grid {\n${toGridCSS(config.grid, 'base').split('\n').map((line) => `  ${line}`).join('\n')}\n}`
  const spans = Array.from({ length: config.grid.columns.lg }, (_, i) => `.col-span-${i + 1} { grid-column: span ${i + 1} / span ${i + 1}; }`).join('\n')
  const responsiveSpans = config.breakpoints.map((bp) => `@media (min-width: ${bp.min}px) {\n${Array.from({ length: config.grid.columns.lg }, (_, i) => `  .${bp.name}\\:col-span-${i + 1} { grid-column: span ${i + 1} / span ${i + 1}; }`).join('\n')}\n}`).join('\n')
  return `:root {\n${[...vars, ...breakpoints].join('\n')}\n}\n\n${containers}\n\n${grid}\n\n${spans}\n\n${responsiveSpans}\n`
}
