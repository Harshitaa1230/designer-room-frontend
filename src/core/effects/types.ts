export type BorderStyle = 'solid' | 'dashed' | 'dotted' | 'double' | 'groove' | 'ridge' | 'none'
export interface RadiusToken { name: string; px: number }
export interface RadiusPreset { name: string; corners: { tl: number; tr: number; br: number; bl: number }; elliptical: { horizontal: number[]; vertical: number[] } | null }
export interface BorderSide { w: number; style: BorderStyle; color: string }
export interface BorderDef { name: string; sides: { top: BorderSide | null; right: BorderSide | null; bottom: BorderSide | null; left: BorderSide | null }; linked: boolean; outline: { w: number; offset: number; color: string } | null; gradient: string | null }
export interface ShadowLayer { x: number; y: number; blur: number; spread: number; color: string; alpha: number; inset: boolean }
export interface ShadowDef { name: string; layers: ShadowLayer[] }
export interface EffectsConfig {
  id: string; name: string; radius: { tokens: RadiusToken[]; presets: RadiusPreset[] }
  borders: BorderDef[]; shadows: ShadowDef[]
  elevation: { levels: number; lightAngle: number; intensity: number; layersPerLevel: number; tint: string; dark: { mode: 'overlay' | 'shadow'; overlayAlpha: number[] } }
  glass: Array<{ name: string; blur: number; saturate: number; bgColor: string; bgAlpha: number; borderAlpha: number; noise: number; highlight: boolean }>
  opacity: { tokens: number[] }
  filters: Array<{ name: string; chain: Array<{ fn: 'blur' | 'brightness' | 'contrast' | 'grayscale' | 'hue-rotate' | 'invert' | 'opacity' | 'saturate' | 'sepia'; v: number }> }>
  version: 1
}
