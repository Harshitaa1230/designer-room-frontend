import { buildSpacing } from '@/core/layout'
import type { LayoutConfig } from '@/core/layout'

export function layoutTokens(config: LayoutConfig): Record<string, string> {
  return Object.fromEntries(buildSpacing(config.spacing).map(({ name, px }) => [name, `${px}px`]))
}
