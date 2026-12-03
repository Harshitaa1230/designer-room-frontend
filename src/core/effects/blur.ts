export function blurCSS(value: number): string {
  if (!Number.isFinite(value) || value < 0) throw new RangeError('Blur must be non-negative.')
  return `filter: blur(${value}px);`
}
export function backdropBlurCSS(value: number, saturate = 1): string {
  if (!Number.isFinite(value) || value < 0 || !Number.isFinite(saturate) || saturate < 0) throw new RangeError('Blur and saturation must be non-negative.')
  return `-webkit-backdrop-filter: blur(${value}px) saturate(${saturate});\nbackdrop-filter: blur(${value}px) saturate(${saturate});`
}
export function progressiveBlurCSS(value: number): string {
  return `${backdropBlurCSS(value)}\nmask-image: linear-gradient(to bottom, black 0%, transparent 100%);`
}
