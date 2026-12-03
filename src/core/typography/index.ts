export { createDefaultTypographyConfig } from './defaults'
export { evaluateFluid, toClamp, type FluidValues } from './fluid'
export { clampAxisValue, readFvarAxes } from './fvar'
export { fallbackOverrides, type FontFallbackOverrides, type FontVerticalMetrics } from './fallback'
export { normalizeFontMeta } from './fontMeta'
export { migrateTypographyConfig } from './migrate'
export { autoLineHeight, autoTracking } from './rhythm'
export { buildScale, SCALE_RATIO_PRESETS, type ScaleOptions, type ScaleStep } from './scale'
export { TypographyConfigSchema, type TypographyConfigInput } from './schema'
export { formatTypographyErrors, validateTypographyConfig } from './validate'
export { scorePair, suggestPairs, type FontPairScore } from './pairing'
export { typographyCss } from './export/css'
export { typographyTailwind } from './export/tailwind'
export { typographyTokens } from './export/tokens'
export { fontFaceCss } from './export/fontface'
export { nextFontSnippet } from './export/nextfont'
export { typographyScss } from './export/scss'
export type {
  FontAxis,
  FontMeta,
  FontSlot,
  FontSource,
  TypographyConfig,
  TypographyFontConfig,
  TypographyRole,
  TypographyRoleConfig,
} from './types'
