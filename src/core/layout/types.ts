export type SpacingMethod = 'geometric' | 'linear' | 'tshirt' | 'custom'
export type SpacingUnit = 'px' | 'rem'

export interface SpacingToken { name: string; px: number }
export interface SpacingConfig {
  base: number
  method: SpacingMethod
  ratio: number
  steps: number
  unit: SpacingUnit
  fluid: { enabled: boolean; minVw: number; maxVw: number; minScale: number; maxScale: number }
  tokens: SpacingToken[]
}
export interface Breakpoint { name: string; min: number }
export interface ContainerDef { name: string; max: number; padding: string; centered: boolean; appliesAt?: string; ch?: number }
export interface GridConfig {
  columns: { base: number; md: number; lg: number }
  gutter: { base: string; lg: string }
  margin: { base: string; lg: string }
  alignment?: 'start' | 'center' | 'stretch'
}
export interface BoxPreset { name: string; padding: string[]; margin: string[] }
export interface LayoutConfig {
  id: string
  name: string
  spacing: SpacingConfig
  breakpoints: Breakpoint[]
  containers: ContainerDef[]
  grid: GridConfig
  boxPresets: BoxPreset[]
  version: 1
}
export interface FlexSnippet {
  name: string
  container: { direction: 'row' | 'column' | 'row-reverse' | 'column-reverse'; wrap: 'nowrap' | 'wrap' | 'wrap-reverse'; justify: string; alignItems: string; alignContent: string; gap: string }
  items: Array<{ grow: number; shrink: number; basis: string; alignSelf: string; order: number; minWidth: string }>
}
export interface GridSnippet { name: string; columns: string[]; rows: string[]; areas: string[][]; gap: string; justify: string; align: string }
