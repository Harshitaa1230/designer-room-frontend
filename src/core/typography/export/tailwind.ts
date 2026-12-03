import { autoLineHeight, autoTracking } from '../rhythm'
import { buildScale } from '../scale'
import type { TypographyConfig } from '../types'

export function typographyTailwind(config: TypographyConfig): string {
  const sizes = buildScale(config.scale).map(({ step, px }) => `        '${step}': ['${(px / 16).toFixed(4)}rem', { lineHeight: '${autoLineHeight(px)}', letterSpacing: '${autoTracking(px)}em' }],`).join('\n')
  const fonts = Object.entries(config.fonts).map(([slot, font]) => `        ${slot}: ['${font.family}', '${slot === 'mono' ? 'ui-monospace, monospace' : 'ui-sans-serif, system-ui, sans-serif'}'],`).join('\n')
  return `// Add to theme.extend in tailwind.config.js\n{
  fontFamily: {\n${fonts}\n  },\n  fontSize: {\n${sizes}\n  },\n}`
}
