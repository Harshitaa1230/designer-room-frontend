import type { ContainerDef } from './types'

export function toContainerCSS(definition: ContainerDef, spacingValues: Record<string, number | string> = {}): string {
  const rawPadding = spacingValues[definition.padding] ?? definition.padding
  const padding = typeof rawPadding === 'number' ? `${rawPadding}px` : rawPadding
  const max = definition.ch ? `${definition.ch}ch` : `${definition.max}px`
  const width = definition.centered ? `min(calc(100% - 2 * ${padding}), ${max})` : `min(100%, ${max})`
  return `.${definition.name} {\n  width: ${width};\n${definition.centered ? '  margin-inline: auto;\n' : ''}}`
}
