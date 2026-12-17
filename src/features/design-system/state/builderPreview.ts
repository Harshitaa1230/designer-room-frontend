import { generatePalette, type PaletteConfig, type PaletteMode } from '@dr/color-engine'

/** The palette generation function used by the Craftroom Builder preview. */
export function generateBuilderPreview(config: PaletteConfig, mode: PaletteMode = 'light', seed = 0) {
  return generatePalette(config, seed, mode)
}
