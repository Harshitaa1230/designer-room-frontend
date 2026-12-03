import { describe, expect, it } from 'vitest'
import { parseSvg, sanitizeSvgString } from './parse'
import { normalizeIcon } from './normalize'
import { ICON_CATALOG } from './defaults'

describe('safe icon parsing and normalization', () => {
  it('removes executable and external SVG content', () => {
    const safe = sanitizeSvgString('<svg onload="alert(1)"><script>alert(1)</script><foreignObject/><path d="M0 0" onclick="x()" href="https://bad"/></svg>')
    expect(safe).not.toMatch(/script|foreignObject|onload|onclick|https:/i)
    expect(parseSvg(safe).nodes).toHaveLength(1)
  })
  it('normalization is idempotent and keeps currentColor', () => {
    const icon = ICON_CATALOG.find((item) => item.name === 'arrow-right')!
    expect(normalizeIcon(normalizeIcon(icon))).toEqual(normalizeIcon(icon))
    const parsed = parseSvg('<svg viewBox="0 0 24 24"><path d="M1.12345 2" stroke="#ff0000"/></svg>')
    expect(normalizeIcon(parsed).nodes[0].attrs.stroke).toBe('currentColor')
  })
})
