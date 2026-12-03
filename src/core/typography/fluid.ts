export interface FluidValues {
  minPx: number
  maxPx: number
  minVw: number
  maxVw: number
}

export function toClamp(minPx: number, maxPx: number, minVw: number, maxVw: number): string {
  if (![minPx, maxPx, minVw, maxVw].every(Number.isFinite)) throw new TypeError('Fluid values must be finite numbers.')
  if (minPx <= 0 || maxPx < minPx || maxPx > minPx * 2.5) throw new RangeError('Fluid maximum must be between its minimum and 2.5 times its minimum.')
  if (minVw <= 0 || maxVw <= minVw) throw new RangeError('Maximum viewport must be greater than a positive minimum viewport.')

  const slope = (maxPx - minPx) / (maxVw - minVw)
  const intercept = minPx - slope * minVw
  const minRem = Number((minPx / 16).toFixed(4))
  const maxRem = Number((maxPx / 16).toFixed(4))
  const interceptRem = Number((intercept / 16).toFixed(4))
  const slopeVw = Number((slope * 100).toFixed(4))
  return `clamp(${minRem}rem, ${interceptRem}rem + ${slopeVw}vw, ${maxRem}rem)`
}

export function evaluateFluid({ minPx, maxPx, minVw, maxVw }: FluidValues, viewportWidth: number): number {
  if (viewportWidth <= minVw) return minPx
  if (viewportWidth >= maxVw) return maxPx
  const slope = (maxPx - minPx) / (maxVw - minVw)
  return minPx + slope * (viewportWidth - minVw)
}
