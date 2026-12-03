export function alphaColor(hex: string, alpha: number): string {
  if (!/^#[\da-f]{6}$/i.test(hex) || !Number.isFinite(alpha) || alpha < 0 || alpha > 1) throw new RangeError('Provide a six digit hex color and alpha from 0 to 1.')
  const value = Number.parseInt(hex.slice(1), 16)
  return `rgb(${(value >> 16) & 255} ${(value >> 8) & 255} ${value & 255} / ${Number((alpha * 100).toFixed(2))}%)`
}

export function colorMixOpacity(hex: string, alpha: number): string {
  if (!/^#[\da-f]{6}$/i.test(hex) || !Number.isFinite(alpha) || alpha < 0 || alpha > 1) throw new RangeError('Provide a six digit hex color and alpha from 0 to 1.')
  return `color-mix(in oklch, ${hex} ${Number((alpha * 100).toFixed(2))}%, transparent)`
}

export function roundTripOpacity(alpha: number): string { return `${Math.round(Math.max(0, Math.min(1, alpha)) * 100)}%` }
