import { clamp, hexFromOklch, normalizeHue, oklchInfo } from './gamut'
import type { NeutralTint } from './types'

const MIN_NEUTRAL_CHROMA = 0.012
const MAX_NEUTRAL_CHROMA = 0.02

export function deriveNeutralV2(primary: string, tint: NeutralTint, seed = 0): string {
  const info = oklchInfo(primary)
  const hue =
    tint === 'cool'
      ? normalizeHue(info.h + 180 + seed * 3)
      : tint === 'warm'
        ? normalizeHue(info.h + 10 + seed * 3)
        : normalizeHue(info.h + seed * 3)
  const chroma = clamp(info.c * 0.1, MIN_NEUTRAL_CHROMA, MAX_NEUTRAL_CHROMA)
  const lightness = clamp(info.l - 0.01, 0.42, 0.72)
  return hexFromOklch(lightness, chroma, hue)
}
