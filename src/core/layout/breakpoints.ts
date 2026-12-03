import type { Breakpoint } from './types'

export function toMediaQuery(breakpoint: Breakpoint, strategy: 'min-width' | 'max-width' = 'min-width'): string {
  return `@media (${strategy}: ${breakpoint.min}px)`
}

export function toContainerQuery(name: string, minWidth: number): string {
  return `@container ${name} (min-width: ${minWidth}px)`
}

export function activeBreakpoint(width: number, breakpoints: Breakpoint[]): Breakpoint | undefined {
  return [...breakpoints].sort((a, b) => a.min - b.min).filter((item) => width >= item.min).at(-1)
}

export function validateBreakpoints(breakpoints: Breakpoint[]): string[] {
  const errors: string[] = []
  const sorted = [...breakpoints].sort((a, b) => a.min - b.min)
  if (new Set(breakpoints.map(({ name }) => name)).size !== breakpoints.length) errors.push('Breakpoint names must be unique.')
  if (sorted.some((item, index) => index > 0 && item.min === sorted[index - 1].min)) errors.push('Breakpoints cannot share the same minimum width.')
  return errors
}
