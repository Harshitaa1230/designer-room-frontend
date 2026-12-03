import { effectiveStrokeWidth } from './stroke'
import { iconSizeValue } from './size'
import { transformedIcon } from './transform'
import type { IconDef, IconStyle } from './types'

function escapeAttr(value: string): string { return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') }

export function toSVG(icon: IconDef, style: IconStyle, options: { meaningful?: boolean; title?: string } = {}): string {
  const transformed = transformedIcon(icon, style.rotate, style.flip)
  const attrs: Record<string, string> = {
    xmlns: 'http://www.w3.org/2000/svg', viewBox: transformed.viewBox,
    width: iconSizeValue(style.size, style.unit), height: iconSizeValue(style.size, style.unit),
    fill: style.fill, stroke: style.color, color: style.color, opacity: String(style.opacity),
    'stroke-width': String(effectiveStrokeWidth(icon, style)), 'stroke-linecap': style.strokeLinecap, 'stroke-linejoin': style.strokeLinejoin,
    ...(options.meaningful ? { role: 'img' } : { 'aria-hidden': 'true', focusable: 'false' }),
  }
  const attrString = Object.entries(attrs).map(([key, value]) => `${key}="${escapeAttr(value)}"`).join(' ')
  const nodes = transformed.nodes.map(({ tag, attrs: nodeAttrs }) => `<${tag}${Object.entries(nodeAttrs).map(([key, value]) => ` ${key}="${escapeAttr(String(value))}"`).join('')}/>`).join('')
  const title = options.meaningful ? `<title>${escapeAttr(options.title ?? icon.name)}</title>` : ''
  return `<svg ${attrString}>${title}${nodes}</svg>`
}

export function optimizeSvg(svg: string): string {
  return svg.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim()
}

export function dataUri(svg: string): string { return `data:image/svg+xml,${encodeURIComponent(optimizeSvg(svg))}` }

export function cssMaskRecipe(className: string, uri: string): string { return `.${className} {\n  display: inline-block;\n  width: 1em;\n  height: 1em;\n  background-color: currentColor;\n  mask: url("${uri}") center / contain no-repeat;\n}` }
