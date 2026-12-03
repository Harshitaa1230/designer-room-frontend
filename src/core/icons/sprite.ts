import { toSVG } from './svg'
import type { IconDef, IconStyle } from './types'

export function toSprite(icons: Array<{ icon: IconDef; style: IconStyle }>): string {
  const symbols = icons.map(({ icon, style }) => {
    const svg = toSVG(icon, style).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
    return `<symbol id="${icon.id.replace(/[^a-z\d_-]/gi, '-') }" viewBox="${icon.viewBox}">${svg}</symbol>`
  }).join('\n')
  return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${symbols}\n</svg>`
}

export function spriteUse(icon: IconDef, size = 24): string { return `<svg width="${size}" height="${size}" aria-hidden="true"><use href="#${icon.id.replace(/[^a-z\d_-]/gi, '-')}"/></svg>` }
