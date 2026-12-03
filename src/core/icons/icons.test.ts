import { describe, expect, it } from 'vitest'
import { ICON_CATALOG, createDefaultIconStyle } from './defaults'
import { effectiveStrokeWidth } from './stroke'
import { searchIcons } from './search'
import { toSVG, dataUri } from './svg'

describe('icon engine', () => {
  it('keeps absolute stroke visually consistent across output sizes', () => {
    const icon = ICON_CATALOG[0]
    expect(effectiveStrokeWidth(icon, { ...createDefaultIconStyle(), absoluteStroke: true, size: 48, strokeWidth: 2 })).toBe(1)
  })
  it('ranks exact names above aliases, tags, and fuzzy matches', () => {
    const results = searchIcons(ICON_CATALOG, 'trash')
    expect(results[0].name).toBe('trash')
    expect(searchIcons(ICON_CATALOG, 'delete').some((icon) => icon.name === 'trash')).toBe(true)
    expect(searchIcons(ICON_CATALOG, 'serch')[0].name).toBe('search')
  })
  it('produces an accessible SVG and encoded data URI', () => {
    const svg = toSVG(ICON_CATALOG[0], createDefaultIconStyle(), { meaningful: true })
    expect(svg).toContain('role="img"')
    expect(svg).toContain('<title>arrow-right</title>')
    expect(dataUri(svg)).toMatch(/^data:image\/svg\+xml,/)
  })
})
