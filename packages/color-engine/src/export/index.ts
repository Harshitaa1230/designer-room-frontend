import type { EngineExportFormat, GeneratedPalette } from '../types'
import { exportCss } from './css'
import { exportDtcg } from './dtcg'
import { exportFigma } from './figma'
import { exportTailwindV4 } from './tailwind'

export { exportCss } from './css'
export { exportDtcg, type DtcgDocument } from './dtcg'
export { exportFigma, type FigmaVariable, type FigmaVariableExport } from './figma'
export { exportTailwindV4 } from './tailwind'
export { paletteTokens, type ColorToken } from './tokens'

export function exportPalette(palette: GeneratedPalette, format: EngineExportFormat): string {
  switch (format) {
    case 'css':
      return exportCss(palette)
    case 'tailwind-v4':
      return exportTailwindV4(palette)
    case 'dtcg':
      return JSON.stringify(exportDtcg(palette), null, 2)
    case 'figma':
      return JSON.stringify(exportFigma(palette), null, 2)
  }
}
