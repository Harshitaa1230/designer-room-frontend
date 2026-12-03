import type { GridSnippet } from './types'

export function gridAreasString(areas: string[][]): string {
  if (!areas.length || !areas[0]?.length) throw new RangeError('Grid areas must contain at least one row and column.')
  const width = areas[0].length
  if (areas.some((row) => row.length !== width)) throw new RangeError('Grid area rows must have equal lengths.')
  const points = new Map<string, Array<[number, number]>>()
  areas.forEach((row, y) => row.forEach((name, x) => {
    if (name === '.' || name === '') return
    points.set(name, [...(points.get(name) ?? []), [x, y]])
  }))
  for (const [name, cells] of points) {
    const xs = cells.map(([x]) => x), ys = cells.map(([, y]) => y)
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys)
    if (cells.length !== (maxX - minX + 1) * (maxY - minY + 1)) throw new RangeError(`Grid area "${name}" must be a rectangle.`)
  }
  return areas.map((row) => `  "${row.map((name) => name || '.').join(' ')}"`).join('\n')
}

function track(value: string): string {
  if (/^\d+(?:\.\d+)?fr$/.test(value) || /^\d+(?:\.\d+)?px$/.test(value) || value === 'auto') return value
  if (/^(?:auto-fit|auto-fill)$/.test(value)) return `repeat(${value}, minmax(0, 1fr))`
  if (/^minmax\(.+\)$/.test(value) || /^repeat\(.+\)$/.test(value)) return value
  throw new RangeError(`Unsupported grid track: ${value}`)
}

export function gridToCSS(snippet: GridSnippet): string {
  const rules = [`display: grid;`, `grid-template-columns: ${snippet.columns.map(track).join(' ')};`, `grid-template-rows: ${snippet.rows.map(track).join(' ')};`, `gap: ${snippet.gap};`, `justify-items: ${snippet.justify};`, `align-items: ${snippet.align};`]
  if (snippet.areas.length) rules.push(`grid-template-areas:\n${gridAreasString(snippet.areas)};`)
  return `.grid-playground {\n${rules.map((rule) => `  ${rule}`).join('\n')}\n}`
}
