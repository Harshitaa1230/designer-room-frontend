import { IconDefSchema } from './schema'
import type { IconDef, IconNode } from './types'

const SAFE_TAGS = new Set(['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'g'])
const SAFE_ATTRS = new Set(['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'x2', 'y1', 'y2', 'width', 'height', 'points', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'fill-rule', 'clip-rule', 'transform'])
const ESCAPED_ATTR = /([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g

export function sanitizeSvgString(svg: string): string {
  return svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\s*(script|style|foreignObject)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|style|foreignObject)\b[^>]*\/?\s*>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+(?:href|xlink:href)\s*=\s*("(?!#)[^"]*"|'(?!#)[^']*'|[^\s>]+)/gi, '')
    .replace(/url\(\s*(['"]?)(?!#|data:image\/)[^)]+\)/gi, 'none')
}

function attrsOf(source: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  for (const match of source.matchAll(ESCAPED_ATTR)) {
    const key = match[1]
    if (!SAFE_ATTRS.has(key) || key.toLowerCase().startsWith('on')) continue
    attrs[key] = match[2] ?? match[3] ?? match[4] ?? ''
  }
  return attrs
}

export function parseSvg(svg: string, metadata: Partial<Pick<IconDef, 'id' | 'name' | 'set' | 'license' | 'tags' | 'category'>> = {}): IconDef {
  const sanitized = sanitizeSvgString(svg)
  const root = sanitized.match(/<svg\b([^>]*)>/i)
  if (!root) throw new TypeError('SVG root element is missing.')
  const rootAttrs = attrsOf(root[1])
  const viewBox = rootAttrs.viewBox ?? '0 0 24 24'
  const nodes: IconNode[] = []
  const nodePattern = /<\s*(path|circle|rect|line|polyline|polygon|ellipse|g)\b([^>]*?)(?:\/>|>([\s\S]*?)<\s*\/\s*\1\s*>)/gi
  for (const match of sanitized.matchAll(nodePattern)) {
    const tag = match[1].toLowerCase()
    if (!SAFE_TAGS.has(tag)) continue
    if (tag === 'g') {
      const children = match[3] ?? ''
      const groupTransform = attrsOf(match[2]).transform
      const childNodes = [...children.matchAll(/<\s*(path|circle|rect|line|polyline|polygon|ellipse)\b([^>]*?)\/?\s*>/gi)]
      const childAttrs = childNodes.flatMap((child) => {
        const attrs = attrsOf(child[2])
        if (groupTransform) attrs.transform = [groupTransform, attrs.transform].filter(Boolean).join(' ')
        return [{ tag: child[1].toLowerCase() as IconNode['tag'], attrs }]
      })
      if (!childAttrs.length) continue
      nodes.push(...childAttrs)
      continue
    }
    nodes.push({ tag: tag as IconNode['tag'], attrs: attrsOf(match[2]) })
  }
  if (!nodes.length) throw new TypeError('SVG has no supported shape elements.')
  const hasStroke = nodes.some(({ attrs }) => attrs.stroke && attrs.stroke !== 'none')
  const hasFill = nodes.some(({ attrs }) => attrs.fill && attrs.fill !== 'none')
  const icon: IconDef = {
    id: metadata.id ?? `custom:${metadata.name ?? 'uploaded-icon'}`,
    name: metadata.name ?? 'uploaded-icon', set: metadata.set ?? 'custom', license: metadata.license ?? 'User supplied',
    viewBox, nodes, tags: metadata.tags ?? [], category: metadata.category ?? 'custom', style: hasStroke && hasFill ? 'duotone' : hasFill ? 'fill' : 'stroke',
  }
  return IconDefSchema.parse(icon)
}
