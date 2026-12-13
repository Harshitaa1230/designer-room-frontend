import {
  HARMONY_SHIFTS,
  hexFromOklch,
  normalizeColor,
  normalizeHue,
  oklchInfo,
  type PaletteConfig,
} from '@dr/color-engine'

function shiftedBase(
  primary: string,
  hueDelta: number,
  chromaScale: number,
  lightnessDelta: number,
  fallbackHue: number,
): string {
  const info = oklchInfo(primary, fallbackHue)
  return hexFromOklch(
    info.l + lightnessDelta,
    info.c * chromaScale,
    normalizeHue(info.h + hueDelta),
  )
}

/**
 * The v2 engine's separation guard pushes derived roles apart when their OKLCH
 * delta is tiny. It fires for analogous roles (30° apart) and for the
 * complementary accent (24° from the primary), moving them 10–20° off their
 * documented harmony offset. Resolve explicit harmony bases before generating
 * so every mode lands on its intended hue.
 *
 * Monochrome intentionally keeps one hue and is handled by the engine, and
 * explicit user bases always win. The returned config is only used for
 * generation/export, so the persisted config keeps `secondary`/`accent` null
 * and continues to follow the selected harmony mode.
 */
export function resolveHarmonyConfig(config: PaletteConfig): PaletteConfig {
  if (config.harmonyMode === 'monochrome') return config

  const explicitSecondary = normalizeColor(config.baseColors.secondary)
  const explicitAccent = normalizeColor(config.baseColors.accent)
  if (explicitSecondary && explicitAccent) return config

  const primary = normalizeColor(config.baseColors.primary) ?? config.baseColors.primary
  const primaryHue = oklchInfo(primary).h
  const shifts = HARMONY_SHIFTS[config.harmonyMode]

  return {
    ...config,
    baseColors: {
      ...config.baseColors,
      secondary: explicitSecondary ?? shiftedBase(primary, shifts.secondary, 0.86, -0.03, primaryHue),
      accent: explicitAccent ?? shiftedBase(primary, shifts.accent, 0.86 * 1.08, 0.02, primaryHue),
    },
  }
}
