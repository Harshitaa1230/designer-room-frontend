import type { TypographyConfig } from '../types'

export function nextFontSnippet(config: TypographyConfig): string {
  const fonts = Object.entries(config.fonts).map(([slot, font]) => `export const ${slot}Font = ${font.source === 'google' ? `"${font.family}"` : `"${font.family}"`};`).join('\n')
  return `// Load these with next/font/google or next/font/local\n${fonts}\n\n// Example:\n// import { ${config.fonts.heading.family.replace(/\W/g, '')} } from 'next/font/google'\n`
}
