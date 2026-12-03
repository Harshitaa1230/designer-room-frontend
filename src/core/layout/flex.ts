import type { FlexSnippet } from './types'

export function flexToCSS(snippet: FlexSnippet): string {
  const container = snippet.container
  const rules = [
    'display: flex;', `flex-direction: ${container.direction};`, `flex-wrap: ${container.wrap};`,
    `justify-content: ${container.justify};`, `align-items: ${container.alignItems};`,
    `align-content: ${container.alignContent};`, `gap: ${container.gap};`,
  ]
  const items = snippet.items.map((item, index) => `.item-${index + 1} {\n  flex: ${item.grow} ${item.shrink} ${item.basis};\n  align-self: ${item.alignSelf};\n  order: ${item.order};\n  min-width: ${item.minWidth};\n}`).join('\n')
  return `.flex-container {\n${rules.map((rule) => `  ${rule}`).join('\n')}\n}\n\n${items}`
}

export function flexToTailwind(snippet: FlexSnippet): string {
  const c = snippet.container
  const safe = (value: string) => value.replace(/[^a-z0-9-]/gi, '')
  return `flex ${c.direction === 'row' ? 'flex-row' : c.direction === 'column' ? 'flex-col' : `flex-${safe(c.direction)}`} ${c.wrap === 'nowrap' ? 'flex-nowrap' : 'flex-wrap'} justify-${safe(c.justify)} items-${safe(c.alignItems)} gap-[${c.gap}]`
}
