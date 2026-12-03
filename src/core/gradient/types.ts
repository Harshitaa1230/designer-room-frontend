export type ColorSpace = 'srgb' | 'oklch'

export type GradientType = 'linear' | 'radial' | 'repeating-linear' | 'repeating-radial'

export type Easing = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out'

export type GradientBuildMode = 'ordered' | 'lightness' | 'hue' | 'smooth' | 'harmonic' | 'shuffle'

export interface Stop {
  id: string
  color: string
  position: number
  alpha?: number
  token?: string
  locked?: boolean
}

export interface Hint {
  id: string
  leftStopId: string
  rightStopId: string
  position: number
}

export interface GradientSource {
  paletteId: string
  linked: boolean
  mode?: GradientBuildMode
  includeShades?: boolean
  includeSemantic?: boolean
  intermediateStops?: number
  seed?: number
}

export interface Gradient {
  version: 1
  id: string
  name: string
  type: GradientType
  angle: number
  colorSpace: ColorSpace
  stops: Stop[]
  hints?: Hint[]
  easing?: Easing
  source?: GradientSource
}
