import type { FontFallbackOverrides, FontVerticalMetrics } from '../fallback'

export function fontFaceCss(family: string, url: string, weights: number[], fallback?: FontFallbackOverrides): string {
  const declarations = [`  font-family: '${family}';`, `  src: url('${url}') format('woff2');`, '  font-style: normal;', `  font-weight: ${Math.min(...weights)} ${Math.max(...weights)};`, '  font-display: swap;']
  const css = `@font-face {\n${declarations.join('\n')}\n}`
  const link = `<link rel="preload" href="${url}" as="font" type="font/woff2" crossorigin>`
  const metricCss = fallback ? `\n\n@font-face {\n  font-family: '${family} Fallback';\n  src: local('Arial');\n  size-adjust: ${fallback.sizeAdjust};\n  ascent-override: ${fallback.ascentOverride};\n  descent-override: ${fallback.descentOverride};\n  line-gap-override: ${fallback.lineGapOverride};\n}` : ''
  return `${link}\n\n${css}${metricCss}`
}

export type { FontVerticalMetrics }
