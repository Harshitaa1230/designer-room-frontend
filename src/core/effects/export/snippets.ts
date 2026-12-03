import type { EffectsConfig, ShadowLayer } from '../types'
import { toBoxShadow } from '../shadow'
import { toRadiusCSS } from '../radius'

export function effectSnippet(config: EffectsConfig, format: 'css' | 'react' | 'html' = 'css'): string {
  const radius = toRadiusCSS([config.radius.tokens[0]?.px ?? 0, config.radius.tokens[0]?.px ?? 0, config.radius.tokens[0]?.px ?? 0, config.radius.tokens[0]?.px ?? 0])
  const shadow = toBoxShadow(config.shadows[0]?.layers ?? [])
  if (format === 'react') return `<div style={{ borderRadius: '${radius}', boxShadow: '${shadow}' }}>Card content</div>`
  if (format === 'html') return `<div class="effect-card">Card content</div>\n<style>.effect-card { border-radius: ${radius}; box-shadow: ${shadow}; }</style>`
  return `.effect-card {\n  border-radius: ${radius};\n  box-shadow: ${shadow};\n}`
}

export function svgNoiseFilter(id = 'noise', baseFrequency = 0.8): string {
  return `<svg xmlns="http://www.w3.org/2000/svg"><filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="${baseFrequency}" numOctaves="3" stitchTiles="stitch"/></filter></svg>`
}

export function asShadowLayer(input: ShadowLayer): ShadowLayer { return { ...input } }
