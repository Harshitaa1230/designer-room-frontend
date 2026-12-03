import type { TypographyConfig, TypographyFontConfig, TypographyRole } from './types'

const font = (family: string, source: TypographyFontConfig['source']): TypographyFontConfig => ({
  family,
  source,
  weights: [400, 500, 600, 700],
  axes: {},
})

const ROLE_DEFAULTS: Record<TypographyRole, { step: number; font: TypographyRoleConfigFont; weight: number }> = {
  display: { step: 6, font: 'heading', weight: 700 },
  h1: { step: 5, font: 'heading', weight: 700 },
  h2: { step: 4, font: 'heading', weight: 650 },
  h3: { step: 3, font: 'heading', weight: 600 },
  body: { step: 0, font: 'body', weight: 400 },
  bodySmall: { step: -1, font: 'body', weight: 400 },
  label: { step: -1, font: 'body', weight: 600 },
  caption: { step: -2, font: 'body', weight: 400 },
  button: { step: 0, font: 'body', weight: 600 },
}

type TypographyRoleConfigFont = 'heading' | 'body' | 'mono'

export function createDefaultTypographyConfig(): TypographyConfig {
  return {
    version: 1,
    fonts: {
      heading: font('Inter', 'system'),
      body: font('Inter', 'system'),
      mono: font('ui-monospace', 'system'),
    },
    scale: { base: 16, ratio: 1.25, stepsUp: 6, stepsDown: 3 },
    fluid: { enabled: false, minVw: 360, maxVw: 1440, overrides: {} },
    roles: Object.fromEntries(Object.entries(ROLE_DEFAULTS).map(([role, value]) => [role, {
      ...value,
      lineHeight: undefined,
      letterSpacing: undefined,
      manualLineHeight: false,
      manualTracking: false,
      uppercase: false,
    }])) as TypographyConfig['roles'],
    autoRules: { lineHeight: true, letterSpacing: true },
  }
}
