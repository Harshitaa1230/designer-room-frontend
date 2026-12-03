import { buildSpacing } from '../spacing'
import type { LayoutConfig } from '../types'

export function layoutTokens(config: LayoutConfig): string {
  return JSON.stringify({
    $schema: 'https://design-tokens.github.io/community-group/format/',
    spacing: Object.fromEntries(buildSpacing(config.spacing).map(({ name, px }) => [name.replace(/^space-/, ''), { $type: 'dimension', $value: `${(px / 16).toFixed(4)}rem` }])),
    breakpoint: Object.fromEntries(config.breakpoints.map(({ name, min }) => [name, { $type: 'dimension', $value: `${min}px` }])),
    container: Object.fromEntries(config.containers.map(({ name, max }) => [name, { $type: 'dimension', $value: `${max}px` }])),
  }, null, 2)
}
