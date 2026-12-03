export const COMPONENT_KINDS = ['button', 'input', 'form', 'card', 'modal', 'dropdown', 'navbar', 'sidebar', 'tabs', 'accordion', 'tooltip', 'toast', 'table', 'pagination'] as const
export type ComponentKind = (typeof COMPONENT_KINDS)[number]
export type ComponentState = 'default' | 'hover' | 'active' | 'focus' | 'focus-visible' | 'disabled' | 'loading' | 'error' | 'selected'
export type StyleValue = string | number | boolean | null
export type StyleBlock = Record<string, StyleValue>
export interface VariantRule { when: Record<string, string>; style: StyleBlock }
export interface ComponentPartStyle { base: StyleBlock; states: Partial<Record<ComponentState, StyleBlock>>; variantOverrides: VariantRule[]; sizeOverrides: Record<string, StyleBlock> }
export interface BaseComponentSpec {
  id: string; name: string; kind: ComponentKind; version: 1
  tokens: { ref: string }
  anatomy: string[]
  variants: Record<string, string[]>
  defaults: Record<string, string>
  styles: Record<string, ComponentPartStyle>
  props: Array<{ name: string; type: 'boolean' | 'string' | 'number'; default?: StyleValue }>
  a11y: { role: string; keyboard: string[]; minTarget: number }
  content: Record<string, string>
}
export interface DesignSystemRef { ref: string; tokens: Record<string, string | number> }
export interface ResolveContext { variant?: string; size?: string; tone?: string; state?: ComponentState }
export interface A11yIssue { severity: 'error' | 'warning'; message: string; part?: string }
