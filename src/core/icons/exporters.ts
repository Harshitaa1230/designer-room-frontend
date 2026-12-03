import { toSVG } from './svg'
import { cssMaskRecipe, dataUri } from './svg'
import type { IconDef, IconStyle } from './types'

export function exportReactIcon(icon: IconDef, style: IconStyle): string {
  const component = icon.name.replace(/(^|[-\s])([a-z\d])/gi, (_match, _space: string, letter: string) => letter.toUpperCase()).replace(/[^A-Za-z\d]/g, '') || 'Icon'
  const children = icon.nodes.map(({ tag, attrs }) => `<${tag} ${Object.entries(attrs).map(([key, value]) => `${key.replace(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase())}={${JSON.stringify(value)}}`).join(' ')} />`).join('\n      ')
  return `import * as React from 'react';\n\nexport const ${component} = React.forwardRef<SVGSVGElement, React.SVGProps<SVGSVGElement> & { size?: number; strokeWidth?: number }>(function ${component}({ size = ${style.size}, strokeWidth = ${style.strokeWidth}, ...props }, ref) {\n  return (\n    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="${icon.viewBox}" fill="${style.fill}" color="${style.color}" strokeWidth={strokeWidth} strokeLinecap="${style.strokeLinecap}" strokeLinejoin="${style.strokeLinejoin}" {...props}>\n      ${children}\n    </svg>\n  );\n});\n`
}

export function exportVueIcon(icon: IconDef, style: IconStyle): string { return `<template>\n${toSVG(icon, style)}\n</template>\n<script setup>\n// Set size, color, and stroke props on the SVG root.\n</script>` }
export function exportSvelteIcon(icon: IconDef, style: IconStyle): string { return `<script>\n  export let size = ${style.size};\n  export let color = '${style.color}';\n</script>\n\n${toSVG(icon, style).replace('<svg ', '<svg width={size} height={size} color={color} ')}` }
export function exportCssIcon(icon: IconDef, style: IconStyle): string { return cssMaskRecipe(`icon-${icon.name}`, dataUri(toSVG(icon, style))) }
export function exportFigmaSvg(icon: IconDef, style: IconStyle): string { return toSVG(icon, style) }
