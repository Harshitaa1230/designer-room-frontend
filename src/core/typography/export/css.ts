import { autoLineHeight, autoTracking } from '../rhythm'
import { buildScale } from '../scale'
import { toClamp } from '../fluid'
import type { TypographyConfig, TypographyRole } from '../types'

const roleNames: Record<TypographyRole, string> = {
  display: 'display', h1: 'h1', h2: 'h2', h3: 'h3', body: 'body', bodySmall: 'body-small', label: 'label', caption: 'caption', button: 'button',
}

export function typographyCss(config: TypographyConfig): string {
  const scale = buildScale(config.scale)
  const vars = scale.map(({ step, px, rem }) => {
    const override = config.fluid.overrides[String(step)]
    const fluidSize = config.fluid.enabled
      ? toClamp(override?.minPx ?? px * 0.8, override?.maxPx ?? px * 1.2, config.fluid.minVw, config.fluid.maxVw)
      : `${rem}rem`
    return `  --text-${step}: ${fluidSize};`
  })
  const fontVars = Object.entries(config.fonts).map(([slot, font]) => `  --font-${slot}: '${font.family}', ${slot === 'mono' ? 'ui-monospace, monospace' : 'ui-sans-serif, system-ui, sans-serif'};`)
  const roleVars = Object.entries(config.roles).flatMap(([name, role]) => {
    const px = scale.find((item) => item.step === role.step)?.px ?? config.scale.base * config.scale.ratio ** role.step
    const lineHeight = role.lineHeight !== undefined && (role.manualLineHeight || !config.autoRules.lineHeight) ? role.lineHeight : config.autoRules.lineHeight ? autoLineHeight(px) : 1.5
    const tracking = role.letterSpacing !== undefined && (role.manualTracking || !config.autoRules.letterSpacing) ? role.letterSpacing : config.autoRules.letterSpacing ? autoTracking(px, role.uppercase) : 0
    return [`  --lh-${roleNames[name as TypographyRole]}: ${lineHeight};`, `  --ls-${roleNames[name as TypographyRole]}: ${tracking}em;`]
  })
  const classes = Object.entries(config.roles).map(([name, role]) => `.${roleNames[name as TypographyRole]} {\n  font-family: var(--font-${role.font});\n  font-size: var(--text-${role.step});\n  font-weight: ${role.weight};\n  line-height: var(--lh-${roleNames[name as TypographyRole]});\n  letter-spacing: var(--ls-${roleNames[name as TypographyRole]});\n${role.uppercase ? '  text-transform: uppercase;\n' : ''}}`).join('\n\n')
  return `:root {\n${[...fontVars, ...vars, ...roleVars].join('\n')}\n}\n\n${classes}\n`
}
