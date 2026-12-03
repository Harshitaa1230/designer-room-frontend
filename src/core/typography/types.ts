export const FONT_SLOTS = ['heading', 'body', 'mono'] as const
export type FontSlot = (typeof FONT_SLOTS)[number]

export const TYPOGRAPHY_ROLES = ['display', 'h1', 'h2', 'h3', 'body', 'bodySmall', 'label', 'caption', 'button'] as const
export type TypographyRole = (typeof TYPOGRAPHY_ROLES)[number]
export type FontSource = 'google' | 'system' | 'uploaded'

export interface TypographyFontConfig {
  family: string
  source: FontSource
  weights: number[]
  axes: Record<string, number>
}

export interface TypographyRoleConfig {
  step: number
  font: FontSlot
  weight: number
  lineHeight?: number
  letterSpacing?: number
  manualLineHeight?: boolean
  manualTracking?: boolean
  uppercase?: boolean
}

export interface TypographyConfig {
  version: 1
  fonts: Record<FontSlot, TypographyFontConfig>
  scale: { base: number; ratio: number; stepsUp: number; stepsDown: number }
  fluid: {
    enabled: boolean
    minVw: number
    maxVw: number
    overrides: Record<string, { minPx: number; maxPx: number }>
  }
  roles: Record<TypographyRole, TypographyRoleConfig>
  autoRules: { lineHeight: boolean; letterSpacing: boolean }
}

export interface FontAxis {
  tag: string
  name: string
  min: number
  default: number
  max: number
}

export interface FontMeta {
  family: string
  category: string
  weights: number[]
  axes: FontAxis[]
  subsets: string[]
  variable: boolean
  license: string
  tags: string[]
  xHeight?: number
  width?: number
}
