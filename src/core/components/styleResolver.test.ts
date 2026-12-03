import { describe, expect, it } from 'vitest'
import { createDefaultComponentSpec } from './defaults'
import { expandVariants } from './variants'
import { resolveStyle } from './styleResolver'
import { validateComponentSpec } from './validate'

describe('component specs', () => {
  it('merges base, variant, size, then state with last layer winning', () => {
    const spec = createDefaultComponentSpec()
    spec.styles.root.base.bg = '#111111'
    spec.styles.root.variantOverrides.push({ when: { variant: 'solid' }, style: { bg: '#222222' } })
    spec.styles.root.sizeOverrides.md = { bg: '#333333' }
    spec.styles.root.states.hover = { bg: '#444444' }
    expect(resolveStyle(spec, 'root', { variant: 'solid', size: 'md', state: 'hover' }).bg).toBe('#444444')
  })
  it('expands the full variant matrix and detects unresolved tokens', () => {
    const spec = createDefaultComponentSpec()
    expect(expandVariants(spec)).toHaveLength(36)
    expect(() => validateComponentSpec(spec, {})).toThrow(/color\.primary\.500/)
    expect(() => validateComponentSpec(spec, { 'color.primary.500': '#111111', 'color.primary.600': '#111111', 'color.primary.700': '#111111', 'color.onPrimary': '#ffffff', 'color.neutral.100': '#ffffff', 'color.neutral.900': '#000000', 'color.neutral.200': '#eeeeee', 'radius-md': '8px', 'space-4': '16px', 'space-2': '8px', 'space-3': '12px', 'space-1': '4px', 'space-6': '24px', 'text-sm': '14px', 'text-xs': '12px', 'text-md': '16px', 'ring-primary': '0 0 0 3px blue', 'color.semantic.error': '#f00' })).not.toThrow()
  })
})
