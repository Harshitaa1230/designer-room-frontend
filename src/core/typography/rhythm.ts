export function autoLineHeight(fontSizePx: number): number {
  if (!Number.isFinite(fontSizePx) || fontSizePx <= 0) throw new RangeError('Font size must be a positive number.')
  return Number(Math.min(1.7, Math.max(1.05, 1.9 - 0.02 * fontSizePx)).toFixed(3))
}

export function autoTracking(fontSizePx: number, isUpper = false): number {
  if (!Number.isFinite(fontSizePx) || fontSizePx <= 0) throw new RangeError('Font size must be a positive number.')
  const sizeTracking = -Math.min(0.04, Math.max(0, (fontSizePx - 16) * 0.00035))
  return Number((sizeTracking + (isUpper ? 0.05 : 0)).toFixed(4))
}
