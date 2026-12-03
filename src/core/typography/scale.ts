export const SCALE_RATIO_PRESETS = [1.125, 1.2, 1.25, 1.333, 1.414, 1.5, 1.618] as const

export interface ScaleOptions {
  base: number
  ratio: number
  stepsUp: number
  stepsDown: number
}

export interface ScaleStep {
  step: number
  px: number
  rem: number
}

export function buildScale({ base, ratio, stepsUp, stepsDown }: ScaleOptions): ScaleStep[] {
  if (!Number.isFinite(base) || base < 12) throw new RangeError('Typography base size must be at least 12px.')
  if (!Number.isFinite(ratio) || ratio <= 1) throw new RangeError('Scale ratio must be greater than 1.')
  if (!Number.isInteger(stepsUp) || stepsUp < 0 || !Number.isInteger(stepsDown) || stepsDown < 0) {
    throw new RangeError('Scale step counts must be non-negative integers.')
  }

  const steps: ScaleStep[] = []
  for (let step = -stepsDown; step <= stepsUp; step += 1) {
    const px = Number((base * ratio ** step).toFixed(3))
    steps.push({ step, px, rem: Number((px / 16).toFixed(5)) })
  }
  return steps
}
