import type { A11yIssue, BaseComponentSpec, StyleBlock } from './types'
import { resolveStyle } from './styleResolver'

function luminance(hex: string): number | null {
  if (!/^#[\da-f]{6}$/i.test(hex)) return null
  const rgb = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
}
export function contrastRatio(foreground: string, background: string): number | null {
  const a = luminance(foreground), b = luminance(background)
  if (a === null || b === null) return null
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

export function checkComponentA11y(spec: BaseComponentSpec, tokens: Record<string, string | number> = {}): A11yIssue[] {
  const issues: A11yIssue[] = []
  if (spec.a11y.minTarget < 24) issues.push({ severity: 'error', message: 'Interactive target size must be at least 24px.' })
  else if (spec.a11y.minTarget < 44) issues.push({ severity: 'warning', message: 'Target is below the recommended 44px touch size.' })
  const root = resolveStyle(spec, 'root', {}, tokens)
  const foreground = root.fg, background = root.bg
  if (typeof foreground === 'string' && typeof background === 'string') {
    const ratio = contrastRatio(foreground, background)
    if (ratio !== null && ratio < 4.5) issues.push({ severity: 'error', part: 'root', message: `Text contrast is ${ratio.toFixed(2)}:1; body text needs 4.5:1.` })
  }
  const focus = spec.styles.root.states['focus-visible'] ?? spec.styles.root.states.focus
  if (!focus || (!('outline' in focus) && !('ring' in focus))) issues.push({ severity: 'warning', part: 'root', message: 'Add a visible keyboard focus indicator.' })
  return issues
}

export function cssPropertyBlock(style: StyleBlock): string {
  return Object.entries(style).map(([key, value]) => `${key}: ${String(value)};`).join('\n')
}
