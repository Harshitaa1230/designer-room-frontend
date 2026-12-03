import { typographyCss } from './css'
import type { TypographyConfig } from '../types'

export function typographyScss(config: TypographyConfig): string {
  return typographyCss(config).replace(/\x20{2}(--[\w-]+): ([^;]+);/g, (_match, variable: string, value: string) => `$${variable.slice(2)}: ${value};`)
}
