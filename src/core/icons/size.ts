export const ICON_SIZE_PRESETS = [12, 16, 20, 24, 32, 48, 64] as const
export function iconSizeValue(size: number, unit: 'px' | 'rem' | 'em'): string {
  if (!Number.isFinite(size) || size < 8 || size > 512) throw new RangeError('Icon size must be from 8 to 512.')
  return unit === 'px' ? `${size}px` : `${Number((size / 16).toFixed(4))}${unit}`
}
export function opticalSizeWarning(size: number): string | null { return size < 16 ? 'Fine details may become hard to see below 16px.' : null }
