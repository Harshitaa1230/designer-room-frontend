import { buildScale } from '../scale'
import type { TypographyConfig } from '../types'

export function typographyTokens(config: TypographyConfig): string {
  const sizeTokens = Object.fromEntries(buildScale(config.scale).map(({ step, rem }) => [`step-${step}`, { $type: 'dimension', $value: `${rem}rem` }]))
  const fontTokens = Object.fromEntries(Object.entries(config.fonts).map(([slot, font]) => [slot, { $type: 'fontFamily', $value: [font.family] }]))
  const roleTokens = Object.fromEntries(Object.entries(config.roles).map(([name, role]) => [name, { $type: 'typography', $value: { fontFamily: `{font.${role.font}}`, fontWeight: role.weight, fontSize: `{size.step-${role.step}}`, lineHeight: role.lineHeight ?? 'normal', letterSpacing: role.letterSpacing ?? 'normal' } }]))
  return JSON.stringify({ $schema: 'https://design-tokens.github.io/community-group/format/', font: fontTokens, size: sizeTokens, typography: roleTokens }, null, 2)
}
