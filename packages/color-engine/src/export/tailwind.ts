import { oklchString } from '../gamut'
import type { GeneratedPalette } from '../types'
import { paletteTokens } from './tokens'

export function exportTailwindV4(palette: GeneratedPalette): string {
  const lines = paletteTokens(palette).map((token) => {
    const name = token.name.replace(/^--color-/, '').replace(/^--/, '')
    return `  --color-${name}: ${oklchString(token.value)};`
  })
  return ['@theme {', ...lines, '}'].join('\n')
}
