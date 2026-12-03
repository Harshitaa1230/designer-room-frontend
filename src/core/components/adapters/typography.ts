import { buildScale } from '@/core/typography'
import type { TypographyConfig } from '@/core/typography'

export function typographyTokens(config: TypographyConfig): Record<string, string> {
  const steps = buildScale(config.scale)
  const result: Record<string, string> = { 'font.default': config.fonts.body.family, 'font.heading': config.fonts.heading.family, 'font.mono': config.fonts.mono.family }
  for (const role of Object.values(config.roles)) {
    const step = steps.find((item) => item.step === role.step)
    if (step) result[`text.${role.step < 0 ? `minus-${-role.step}` : role.step}`] = `${step.px}px`
  }
  const byRole = (role: keyof TypographyConfig['roles']) => steps.find((item) => item.step === config.roles[role].step)?.px ?? config.scale.base
  result['text-xs'] = `${byRole('caption')}px`
  result['text-sm'] = `${byRole('bodySmall')}px`
  result['text-md'] = `${byRole('body')}px`
  return result
}
