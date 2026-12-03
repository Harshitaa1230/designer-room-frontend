import type { ComponentState } from './types'

export const COMPONENT_STATES: ComponentState[] = ['default', 'hover', 'active', 'focus-visible', 'disabled', 'loading', 'error', 'selected']
export const STATE_SELECTORS: Record<Exclude<ComponentState, 'default'>, string> = {
  hover: ':hover', active: ':active', focus: ':focus', 'focus-visible': ':focus-visible', disabled: ':disabled', loading: '[data-state="loading"]', error: '[data-state="error"]', selected: '[aria-selected="true"]',
}

export function stateAttributes(state: ComponentState): Record<string, string | boolean> {
  if (state === 'disabled') return { disabled: true }
  if (state === 'selected') return { 'aria-selected': 'true' }
  return state === 'default' ? {} : { 'data-state': state }
}
