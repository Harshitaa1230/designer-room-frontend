import { COMPONENT_KINDS } from './types'
import type { BaseComponentSpec, ComponentKind } from './types'

const VARIANTS: Record<string, string[]> = {
  button: ['solid', 'outline', 'ghost', 'link'], input: ['text', 'search', 'select'], form: ['stacked', 'inline'], card: ['product', 'profile', 'stat', 'pricing'],
  modal: ['dialog', 'drawer', 'confirm'], dropdown: ['menu', 'select', 'combobox'], navbar: ['standard', 'sticky', 'glass'], sidebar: ['expanded', 'icon-only'],
  tabs: ['line', 'pill', 'boxed'], accordion: ['single', 'multiple'], tooltip: ['plain', 'rich'], toast: ['success', 'info', 'warning', 'error'],
  table: ['comfortable', 'compact'], pagination: ['numbered', 'load-more'],
}
const anatomy: Record<ComponentKind, string[]> = {
  button: ['root', 'icon-left', 'label', 'icon-right', 'spinner'], input: ['root', 'label', 'control', 'helper', 'error'], form: ['root', 'field', 'label', 'control', 'actions'],
  card: ['root', 'media', 'header', 'body', 'footer', 'actions'], modal: ['root', 'overlay', 'header', 'body', 'footer', 'close'], dropdown: ['root', 'trigger', 'menu', 'item'],
  navbar: ['root', 'brand', 'links', 'actions'], sidebar: ['root', 'header', 'group', 'item', 'footer'], tabs: ['root', 'list', 'trigger', 'panel'],
  accordion: ['root', 'item', 'trigger', 'content'], tooltip: ['root', 'trigger', 'content', 'arrow'], toast: ['root', 'icon', 'title', 'description', 'action', 'close'],
  table: ['root', 'header', 'row', 'cell', 'footer'], pagination: ['root', 'previous', 'pages', 'next'],
}

export function createDefaultComponentSpec(kind: ComponentKind = 'button'): BaseComponentSpec {
  const options = VARIANTS[kind]
  const selectedVariant = options[0]
  return {
    id: `cmp_${kind}_local`, name: kind === 'button' ? 'Primary Button' : `${kind[0].toUpperCase()}${kind.slice(1)} component`, kind, version: 1,
    tokens: { ref: 'local-design-system' }, anatomy: anatomy[kind],
    variants: { variant: options, size: ['sm', 'md', 'lg'], tone: ['primary', 'neutral', 'danger'] },
    defaults: { variant: selectedVariant, size: 'md', tone: 'primary' },
    styles: { root: {
      base: { bg: 'color.primary.500', fg: 'color.onPrimary', radius: 'radius-md', px: 'space-4', py: 'space-2', font: 'text-sm', weight: 600, border: 'none', opacity: 1 },
      states: { hover: { bg: 'color.primary.600' }, active: { bg: 'color.primary.700' }, 'focus-visible': { outline: 'color.primary.500' }, disabled: { opacity: 0.5 }, loading: { opacity: 0.8 } },
      variantOverrides: [
        { when: { variant: 'outline' }, style: { bg: 'transparent', fg: 'color.primary.600', border: '1px solid color.primary.500' } },
        { when: { variant: 'ghost' }, style: { bg: 'transparent', fg: 'color.primary.600', border: 'none' } },
        { when: { variant: 'link' }, style: { bg: 'transparent', fg: 'color.primary.600', border: 'none', px: 0, py: 0 } },
        { when: { tone: 'neutral' }, style: { bg: 'color.neutral.100', fg: 'color.neutral.900', border: '1px solid color.neutral.200' } },
        { when: { tone: 'danger' }, style: { bg: 'color.semantic.error', fg: 'color.onPrimary' } },
      ],
      sizeOverrides: { sm: { px: 'space-3', py: 'space-1', font: 'text-xs' }, lg: { px: 'space-6', py: 'space-3', font: 'text-md' } },
    } },
    props: [{ name: 'loading', type: 'boolean', default: false }, { name: 'fullWidth', type: 'boolean', default: false }],
    a11y: { role: kind === 'button' ? 'button' : kind, keyboard: ['Enter', 'Space'], minTarget: 44 },
    content: { label: kind === 'button' ? 'Continue' : `${kind[0].toUpperCase()}${kind.slice(1)} preview` },
  }
}

export function createSampleSpecs(): BaseComponentSpec[] { return COMPONENT_KINDS.map((kind) => createDefaultComponentSpec(kind)) }
