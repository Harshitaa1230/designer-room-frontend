import { expandVariants } from './variants'
import { resolveStyle } from './styleResolver'
import { stateAttributes } from './states'
import type { BaseComponentSpec, ComponentState, ResolveContext, StyleBlock } from './types'

function cssDeclarations(style: StyleBlock): string {
  const declarations: Record<string, string> = {}
  for (const [key, value] of Object.entries(style)) {
    if (value === null || value === false) continue
    if (key === 'bg') declarations.background = String(value)
    else if (key === 'fg') declarations.color = String(value)
    else if (key === 'radius') declarations.borderRadius = String(value)
    else if (key === 'px') declarations.paddingInline = String(value)
    else if (key === 'py') declarations.paddingBlock = String(value)
    else if (key === 'font') declarations.fontSize = String(value)
    else if (key === 'weight') declarations.fontWeight = String(value)
    else if (key === 'outline') declarations.outline = `2px solid ${String(value)}`
    else declarations[key] = typeof value === 'number' && ['opacity', 'zIndex', 'order', 'flexGrow'].includes(key) ? String(value) : String(value)
  }
  return Object.entries(declarations).map(([key, value]) => `  ${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}: ${value};`).join('\n')
}

function escapeHtml(value: string): string { return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!) }
function htmlTag(kind: string): string { return kind === 'button' ? 'button' : kind === 'input' ? 'input' : kind === 'form' ? 'form' : kind === 'table' ? 'table' : 'div' }

export function renderComponentHTML(spec: BaseComponentSpec, tokens: Record<string, string | number> = {}, context: ResolveContext = {}): string {
  const tag = htmlTag(spec.kind)
  const style = cssDeclarations(resolveStyle(spec, 'root', context, tokens)).replace(/\n/g, ' ')
  const attrs = stateAttributes(context.state ?? 'default')
  const attrString = Object.entries(attrs).map(([key, value]) => value === true ? key : `${key}="${escapeHtml(String(value))}"`).join(' ')
  const label = escapeHtml(spec.content.label ?? spec.name)
  const extras = attrString ? ` ${attrString}` : ''
  const open = `<${tag} class="${spec.id}" style="${escapeHtml(style)}"${extras}${tag === 'button' ? ' type="button"' : ''}>`
  if (tag === 'input') return `<label>${label}<input class="${spec.id}" style="${escapeHtml(style)}"${attrs.disabled ? ' disabled' : ''}></label>`
  return `${open}${label}</${tag}>`
}

export function componentCss(spec: BaseComponentSpec, tokens: Record<string, string | number> = {}): string {
  const base = resolveStyle(spec, 'root', {}, tokens)
  let css = `.${spec.id} {\n${cssDeclarations(base)}\n}`
  const states: Array<[ComponentState, string]> = [['hover', ':hover'], ['active', ':active'], ['focus-visible', ':focus-visible'], ['disabled', ':disabled']]
  for (const [state, selector] of states) {
    const styles = resolveStyle(spec, 'root', { state }, tokens)
    const baseStyle = cssDeclarations(base), stateStyle = cssDeclarations(styles)
    if (stateStyle !== baseStyle) css += `\n\n.${spec.id}${selector} {\n${cssDeclarations(Object.fromEntries(Object.entries(styles).filter(([key, value]) => base[key] !== value)))}\n}`
  }
  for (const combination of expandVariants(spec)) {
    if (Object.entries(combination).every(([key, value]) => spec.defaults[key] === value)) continue
    const style = resolveStyle(spec, 'root', combination, tokens)
    css += `\n\n.${spec.id}[data-${Object.entries(combination).map(([key, value]) => `${key}="${value}"`).join('][data-')}"] {\n${cssDeclarations(style)}\n}`
  }
  return css
}

export function exportReactComponent(spec: BaseComponentSpec): string {
  const title = spec.name.replace(/[^a-z\d]/gi, '') || 'Component'
  const attributes = Object.keys(spec.variants).map((key) => `${key} = "${spec.defaults[key]}"`).join(', ')
  return `import * as React from 'react';\n\ntype Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { ${Object.entries(spec.variants).map(([key, values]) => `${key}?: ${values.map((value) => `'${value}'`).join(' | ')}`).join('; ')} };\n\nexport const ${title} = React.forwardRef<HTMLButtonElement, Props>(function ${title}({ ${attributes}, children = '${spec.content.label ?? spec.name}', ...props }, ref) {\n  return <button ref={ref} data-variant={variant} data-size={size} data-tone={tone} {...props}>{children}</button>;\n});\n`
}

export function exportTailwindComponent(spec: BaseComponentSpec, tokens: Record<string, string | number> = {}): string {
  const style = resolveStyle(spec, 'root', {}, tokens)
  const classes = ['inline-flex', 'items-center', 'justify-center', 'font-medium', `rounded-[${style.radius}]`, `bg-[${style.bg}]`, `text-[${style.fg}]`, `px-[${style.px}]`, `py-[${style.py}]`, `text-[${style.font}]`]
  return `// ${spec.name}\nconst className = '${classes.join(' ')}';`
}

export function exportComponentTokens(spec: BaseComponentSpec): string {
  return JSON.stringify({ component: { [spec.kind]: { [spec.name.toLowerCase().replace(/\s+/g, '-')]: { ...spec.styles.root.base } } } }, null, 2)
}

export function exportStorybook(spec: BaseComponentSpec): string {
  const title = spec.name.replace(/[^a-z\d]/gi, '') || 'Component'
  const matrix = expandVariants(spec).map((variant, index) => `  { args: ${JSON.stringify(variant)}, name: 'Variant ${index + 1}' },`).join('\n')
  return `import type { Meta, StoryObj } from '@storybook/react';\nimport { ${title} } from './${title}';\n\nconst meta = { component: ${title}, title: 'Components/${spec.name}' } satisfies Meta<typeof ${title}>;\nexport default meta;\ntype Story = StoryObj<typeof meta>;\n\nexport const Matrix: Story = { render: () => <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>{[\n${matrix}\n].map((args, index) => <${title} key={index} {...args} />)}</div> };\n`
}

export function exportComponentFigmaSpec(spec: BaseComponentSpec): string {
  return JSON.stringify({ type: 'COMPONENT_SET', name: spec.name, variants: expandVariants(spec).map((properties) => ({ properties, component: spec.id })) }, null, 2)
}
