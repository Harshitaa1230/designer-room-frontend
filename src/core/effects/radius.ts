export type Corners = [topLeft: number, topRight: number, bottomRight: number, bottomLeft: number]

export function toRadiusCSS(corners: Corners, elliptical?: { horizontal: Corners; vertical: Corners } | null): string {
  const horizontal = elliptical?.horizontal ?? corners
  const vertical = elliptical?.vertical
  const shorthand = (values: number[]) => {
    const [a, b, c, d] = values
    if (a === b && a === c && a === d) return `${a}px`
    if (a === c && b === d) return `${a}px ${b}px`
    if (b === d) return `${a}px ${b}px ${c}px`
    return values.map((value) => `${value}px`).join(' ')
  }
  return vertical ? `${shorthand(horizontal)} / ${shorthand(vertical)}` : shorthand(horizontal)
}

export function clampRadius(width: number, height: number, radii: Corners): Corners {
  if (width < 0 || height < 0 || ![width, height, ...radii].every(Number.isFinite)) throw new RangeError('Box size and radii must be finite and non-negative.')
  const [tl, tr, br, bl] = radii.map((value) => Math.max(0, value)) as Corners
  const factors = [width / Math.max(1, tl + tr), width / Math.max(1, bl + br), height / Math.max(1, tl + bl), height / Math.max(1, tr + br)]
  const scale = Math.min(1, ...factors)
  return [tl * scale, tr * scale, br * scale, bl * scale]
}

export function radiusPreset(name: string): string {
  const presets: Record<string, string> = { none: '0', sm: '4px', md: '8px', lg: '12px', xl: '20px', pill: '9999px', circle: '50%', squircle: '24px' }
  return presets[name] ?? '0'
}
