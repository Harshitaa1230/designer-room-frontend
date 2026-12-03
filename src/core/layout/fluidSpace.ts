export function fluidSpace(minPx: number, maxPx: number, minVw: number, maxVw: number): string {
  if (![minPx, maxPx, minVw, maxVw].every(Number.isFinite)) throw new TypeError('Fluid spacing values must be finite.')
  if (minPx < 0 || maxPx < minPx || maxPx > minPx * 2.5) throw new RangeError('Fluid maximum must be between its minimum and 2.5 times its minimum.')
  if (minVw <= 0 || maxVw <= minVw) throw new RangeError('Maximum viewport must exceed a positive minimum viewport.')
  const slope = (maxPx - minPx) / (maxVw - minVw)
  const interceptRem = (minPx - slope * minVw) / 16
  return `clamp(${(minPx / 16).toFixed(4)}rem, ${interceptRem.toFixed(4)}rem + ${(slope * 100).toFixed(4)}vw, ${(maxPx / 16).toFixed(4)}rem)`
}

export function evaluateFluidSpace(minPx: number, maxPx: number, minVw: number, maxVw: number, width: number): number {
  if (width <= minVw) return minPx
  if (width >= maxVw) return maxPx
  return minPx + ((maxPx - minPx) * (width - minVw)) / (maxVw - minVw)
}

export function fluidSpacePairs(tokens: Array<{ name: string; px: number }>, minVw: number, maxVw: number) {
  return tokens.slice(0, -1).map((token, index) => {
    const next = tokens[index + 1]
    return { name: `${token.name}-${next.name}`, css: fluidSpace(token.px, next.px, minVw, maxVw) }
  })
}
