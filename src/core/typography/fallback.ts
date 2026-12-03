export interface FontVerticalMetrics {
  ascent: number
  descent: number
  lineGap: number
}

export interface FontFallbackOverrides {
  sizeAdjust: string
  ascentOverride: string
  descentOverride: string
  lineGapOverride: string
}

function percent(value: number): string {
  return `${Number(value.toFixed(2))}%`
}

/** Produce CSS metric overrides that make a system fallback align with the chosen font. */
export function fallbackOverrides(font: FontVerticalMetrics, fallback: FontVerticalMetrics): FontFallbackOverrides {
  const fontHeight = font.ascent + Math.abs(font.descent)
  const fallbackHeight = fallback.ascent + Math.abs(fallback.descent)
  if (![fontHeight, fallbackHeight].every((value) => Number.isFinite(value) && value > 0)) {
    throw new RangeError('Font ascent and descent metrics must have a positive total height.')
  }
  return {
    sizeAdjust: percent((fontHeight / fallbackHeight) * 100),
    ascentOverride: percent((font.ascent / fontHeight) * 100),
    descentOverride: percent((Math.abs(font.descent) / fontHeight) * 100),
    lineGapOverride: percent((Math.max(0, font.lineGap) / fontHeight) * 100),
  }
}
