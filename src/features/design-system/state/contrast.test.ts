import { describe, expect, it } from 'vitest'
import {
  READABLE_DARK_TEXT,
  READABLE_LIGHT_TEXT,
  contrastBadge,
  contrastGrade,
  contrastRatio,
  pickReadableText,
} from './contrast'

describe('contrast helpers', () => {
  it('picks white text on dark pills and near-black text on light pills', () => {
    expect(pickReadableText('#120203')).toBe(READABLE_LIGHT_TEXT)
    expect(pickReadableText('#f7f4ec')).toBe(READABLE_DARK_TEXT)
  })

  it('returns the WCAG ratio in the documented 1–21 range', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0)
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5)
  })

  it('grades normal-weight body text with the AA and AAA thresholds', () => {
    expect(contrastGrade(7)).toBe('AAA')
    expect(contrastGrade(6.99)).toBe('AA')
    expect(contrastGrade(4.5)).toBe('AA')
    expect(contrastGrade(4.49)).toBe('Fail')
  })

  it('builds a badge whose ratio matches the auto-picked text color', () => {
    const badge = contrastBadge('#862734')

    expect(badge.textColor).toBe(READABLE_LIGHT_TEXT)
    expect(badge.ratio).toBeGreaterThanOrEqual(4.5)
    expect(badge.passesAA).toBe(true)
    expect(badge.label).toMatch(/^(AAA|AA|Fail) \d+\.\d$/)
    expect(badge.label).toBe(`${badge.grade} ${badge.ratio.toFixed(1)}`)
  })

  it('flags pills where neither black nor white reaches AA', () => {
    // Mid-tone magenta is below 4.5:1 against both brand inks.
    const badge = contrastBadge('#c44a9e')

    expect(badge.passesAA).toBe(false)
    expect(badge.grade).toBe('Fail')
    expect(badge.label.startsWith('Fail ')).toBe(true)
  })
})
