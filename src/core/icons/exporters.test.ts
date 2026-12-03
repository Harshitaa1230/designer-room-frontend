import { describe, expect, it } from 'vitest'
import { ICON_CATALOG, createDefaultIconStyle } from './defaults'
import { exportReactIcon, exportCssIcon, exportVueIcon, exportSvelteIcon } from './exporters'
import { toSprite, spriteUse } from './sprite'

describe('icon exporters', () => {
  const icon = ICON_CATALOG[0]
  const style = createDefaultIconStyle()
  it('emits React, Vue, and Svelte icon snippets', () => {
    expect(exportReactIcon(icon, style)).toContain('forwardRef')
    expect(exportVueIcon(icon, style)).toContain('<template>')
    expect(exportSvelteIcon(icon, style)).toContain('export let size')
  })
  it('supports CSS masks and symbol sprites', () => {
    expect(exportCssIcon(icon, style)).toContain('mask: url(')
    expect(toSprite([{ icon, style }])).toContain('<symbol id="lucide-arrow-right"')
    expect(spriteUse(icon)).toContain('<use href="#lucide-arrow-right"')
  })
})
