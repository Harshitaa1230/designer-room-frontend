import { contrastRatio as engineContrastRatio, readableTextColor } from '@dr/color-engine'

export const READABLE_LIGHT_TEXT = '#FFFFFF'
export const READABLE_DARK_TEXT = '#28231E'

export type ContrastGrade = 'AAA' | 'AA' | 'Fail'

export interface ContrastBadge {
  /** Contrast ratio between the auto-picked text color and the pill color. */
  ratio: number
  grade: ContrastGrade
  /** Black or white, whichever reads better on the pill color. */
  textColor: string
  /** Compact chip label, e.g. "AA 4.8". */
  label: string
  passesAA: boolean
  passesAAA: boolean
}

/** Pick black or white text for a background, using the shared brand inks. */
export function pickReadableText(background: string): string {
  return readableTextColor(background, READABLE_LIGHT_TEXT, READABLE_DARK_TEXT)
}

/** WCAG 2.x contrast ratio between two colors, in the range 1–21. */
export function contrastRatio(foreground: string, background: string): number {
  return engineContrastRatio(foreground, background)
}

/** Highest WCAG 2.x grade reached by a normal-weight body text ratio. */
export function contrastGrade(ratio: number): ContrastGrade {
  if (ratio >= 7) return 'AAA'
  if (ratio >= 4.5) return 'AA'
  return 'Fail'
}

/** Contrast badge for text placed directly on a pill color. */
export function contrastBadge(background: string): ContrastBadge {
  const textColor = pickReadableText(background)
  const ratio = contrastRatio(textColor, background)
  const grade = contrastGrade(ratio)
  return {
    ratio,
    grade,
    textColor,
    label: `${grade} ${ratio.toFixed(1)}`,
    passesAA: ratio >= 4.5,
    passesAAA: ratio >= 7,
  }
}
