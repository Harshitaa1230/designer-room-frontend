import { useMemo, useState } from 'react'
import { Check, Clipboard, Component, Search, ShieldCheck, Undo2, Redo2 } from 'lucide-react'
import { generatePalette } from '@dr/color-engine'
import {
  checkComponentA11y, componentCss, COMPONENT_KINDS, expandVariants, exportComponentFigmaSpec,
  exportComponentTokens, exportReactComponent, exportStorybook, exportTailwindComponent,
  paletteTokens, layoutTokens, effectTokens, typographyTokens, renderComponentHTML, resolveStyle,
} from '@/core/components'
import type { BaseComponentSpec, ComponentKind, ComponentState, ResolveContext, StyleBlock } from '@/core/components'
import { usePaletteStore } from '@/features/design-system/state/usePaletteStore'
import { resolveHarmonyConfig } from '@/features/design-system/state/harmony'
import { useLayoutStore } from '@/features/layout/state/useLayoutStore'
import { useEffectsStore } from '@/features/effects/state/useEffectsStore'
import { useTypographyStore } from '@/features/typography/state/useTypographyStore'
import { useComponentStore } from '@/features/components/state/useComponentStore'

type ExportFormat = 'react' | 'html' | 'css' | 'tailwind' | 'tokens' | 'storybook' | 'figma'
const LABELS: Record<ComponentKind, string> = { button: 'Button', input: 'Input', form: 'Form', card: 'Card', modal: 'Modal', dropdown: 'Dropdown', navbar: 'Navbar', sidebar: 'Sidebar', tabs: 'Tabs', accordion: 'Accordion', tooltip: 'Tooltip', toast: 'Toast', table: 'Table', pagination: 'Pagination' }
const STATES: ComponentState[] = ['default', 'hover', 'active', 'focus-visible', 'disabled', 'loading', 'error', 'selected']
const panel = 'rounded-2xl border border-white/10 bg-[var(--neutral-deep-black)]'
const inputClass = 'w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-white/30'
const EXPORT_FORMATS: ExportFormat[] = ['react', 'html', 'css', 'tailwind', 'tokens', 'storybook', 'figma']

function cssStyle(style: StyleBlock): React.CSSProperties {
  return {
    background: style.bg === 'transparent' ? 'transparent' : style.bg as string,
    color: style.fg as string,
    borderRadius: style.radius as string,
    paddingInline: style.px as string,
    paddingBlock: style.py as string,
    fontSize: style.font as string,
    fontWeight: style.weight as number,
    border: style.border as string,
    outline: style.outline ? `2px solid ${style.outline}` : undefined,
    outlineOffset: style.outline ? 2 : undefined,
    opacity: style.opacity as number,
    minHeight: style.minTarget as number | undefined,
    width: style.fullWidth ? '100%' : undefined,
  }
}

function tokenExport(spec: BaseComponentSpec, tokens: Record<string, string | number>, format: ExportFormat) {
  if (format === 'react') return exportReactComponent(spec)
  if (format === 'html') return `${renderComponentHTML(spec, tokens)}\n\n<style>\n${componentCss(spec, tokens)}\n</style>`
  if (format === 'css') return componentCss(spec, tokens)
  if (format === 'tailwind') return exportTailwindComponent(spec, tokens)
  if (format === 'tokens') return exportComponentTokens(spec)
  if (format === 'storybook') return exportStorybook(spec)
  return exportComponentFigmaSpec(spec)
}

function PreviewComponent({ spec, context, style }: { spec: BaseComponentSpec; context: ResolveContext; style: StyleBlock }) {
  const inline = cssStyle(style)
  const label = spec.content.label ?? spec.name
  if (spec.kind === 'input') return <label className="block w-full max-w-sm text-sm text-slate-600">Email address<input aria-label="Email address" placeholder="you@example.com" disabled={context.state === 'disabled'} readOnly={context.state === 'selected'} style={inline} className="mt-2 block w-full" /></label>
  if (spec.kind === 'pagination') return <nav aria-label="Pagination" className="flex items-center gap-2"><button type="button" style={inline}>Previous</button><span className="px-2 text-sm text-slate-600">1 of 10</span><button type="button" style={inline}>Next</button></nav>
  if (spec.kind === 'table') return <div style={inline} className="w-full max-w-lg overflow-hidden"><div className="grid grid-cols-3 gap-2 border-b p-3 text-xs font-semibold"><span>Name</span><span>Status</span><span>Amount</span></div><div className="grid grid-cols-3 gap-2 p-3 text-xs"><span>Design system</span><span>Active</span><span>$240</span></div></div>
  if (spec.kind === 'tabs') return <div style={inline} className="flex gap-4"><button type="button" style={inline}>Overview</button><button type="button" style={inline}>Details</button></div>
  if (spec.kind === 'accordion') return <details style={inline} className="max-w-sm"><summary className="cursor-pointer">{label}</summary><p className="mt-2 text-sm">Expandable component content.</p></details>
  if (spec.kind === 'toast') return <div role="status" style={inline} className="flex items-center gap-3"><span className="size-2 rounded-full bg-emerald-500" />{label}: Changes saved</div>
  if (spec.kind === 'form') return <form style={inline} className="grid max-w-sm gap-3"><label className="text-xs">Name<input className="mt-1 block w-full rounded border p-2" placeholder="Your name" /></label><button style={inline} type="button">Submit</button></form>
  if (spec.kind === 'navbar') return <nav style={inline} className="flex w-full max-w-xl items-center justify-between"><strong>Brand</strong><span className="flex gap-4 text-xs"><a>Product</a><a>Resources</a></span><button type="button" style={inline}>Sign in</button></nav>
  if (spec.kind === 'sidebar') return <aside style={inline} className="grid gap-2"><b>Workspace</b><span>Overview</span><span>Settings</span></aside>
  if (spec.kind === 'modal') return <section role="dialog" aria-label={label} style={inline} className="max-w-sm"><h3 className="font-semibold">{label}</h3><p className="mt-2 text-sm opacity-70">Review your changes before continuing.</p><div className="mt-4 flex justify-end gap-2"><button type="button" className="px-3 py-2">Cancel</button><button type="button" style={inline}>Confirm</button></div></section>
  if (spec.kind === 'dropdown') return <select aria-label={label} style={inline}><option>{label}</option><option>Another option</option></select>
  return <button type="button" style={inline} disabled={context.state === 'disabled'} aria-busy={context.state === 'loading'}>{context.state === 'loading' ? 'Loading…' : label}</button>
}

export function ComponentStudioPage({ embedded = false }: { embedded?: boolean }) {
  const spec = useComponentStore((state) => state.spec)
  const updateSpec = useComponentStore((state) => state.updateSpec)
  const setKind = useComponentStore((state) => state.setKind)
  const undo = useComponentStore((state) => state.undo)
  const redo = useComponentStore((state) => state.redo)
  const paletteConfig = usePaletteStore((state) => state.config)
  const layoutConfig = useLayoutStore((state) => state.config)
  const effectConfig = useEffectsStore((state) => state.config)
  const typeConfig = useTypographyStore((state) => state.config)
  const [query, setQuery] = useState('')
  const [context, setContext] = useState<ResolveContext>({ variant: spec.defaults.variant, size: spec.defaults.size, tone: spec.defaults.tone, state: 'default' })
  const [part, setPart] = useState('root')
  const [view, setView] = useState<'inspector' | 'export'>('inspector')
  const [format, setFormat] = useState<ExportFormat>('react')
  const [copied, setCopied] = useState(false)
  const resolvedPaletteConfig = useMemo(() => resolveHarmonyConfig(paletteConfig), [paletteConfig])
  const palette = useMemo(() => generatePalette(resolvedPaletteConfig), [resolvedPaletteConfig])
  const tokens = useMemo<Record<string, string | number>>(() => ({
    ...paletteTokens({ primary: palette.primary, secondary: palette.secondary, accent: palette.accent, neutral: palette.neutral }),
    ...layoutTokens(layoutConfig), ...effectTokens(effectConfig), ...typographyTokens(typeConfig),
    'color.onPrimary': 'var(--neutral-white)',
    'color.semantic.error': 'var(--warning)',
  }), [palette, layoutConfig, effectConfig, typeConfig])
  const resolved = resolveStyle(spec, part, context, tokens)
  const matrix = expandVariants(spec)
  const issues = checkComponentA11y(spec, tokens)
  const exportText = useMemo(() => tokenExport(spec, tokens, format), [spec, tokens, format])
  const filteredKinds = COMPONENT_KINDS.filter((kind) => LABELS[kind].toLowerCase().includes(query.toLowerCase()))

  const contextUpdate = (key: 'variant' | 'size' | 'tone' | 'state', value: string) => setContext((current) => ({ ...current, [key]: value }))
  const copy = async () => { try { await navigator.clipboard.writeText(exportText); setCopied(true); window.setTimeout(() => setCopied(false), 1200) } catch { setCopied(false) } }

  return (
    <main className={`${embedded ? 'h-full min-h-0 overflow-y-auto' : 'min-h-dvh'} bg-[var(--neutral-background)] px-3 pb-6 text-white sm:px-5`}>
      <header className="mx-auto flex max-w-[1800px] items-center justify-between gap-3 border-b border-white/8 py-4"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-xl bg-white text-black"><Component className="size-4" /></span><div><div className="text-[10px] uppercase tracking-[0.18em] text-white/35">Craftroom / Studio</div><h1 className="mt-0.5 text-lg font-semibold">Component Studio</h1></div></div><div className="flex items-center gap-2"><button type="button" aria-label="Undo" onClick={undo} className="rounded-lg border border-white/10 p-2 text-white/60 hover:bg-white/8"><Undo2 className="size-4" /></button><button type="button" aria-label="Redo" onClick={redo} className="rounded-lg border border-white/10 p-2 text-white/60 hover:bg-white/8"><Redo2 className="size-4" /></button></div></header>
      <div className="mx-auto grid max-w-[1800px] gap-3 py-3 xl:grid-cols-[190px_minmax(0,1fr)_320px]">
        <aside className={`${panel} min-w-0 p-3`} aria-label="Component library"><div className="relative"><Search className="absolute left-3 top-2.5 size-3.5 text-white/30" /><input aria-label="Search components" className={`${inputClass} pl-9 text-xs`} placeholder="Find component" value={query} onChange={(event) => setQuery(event.target.value)} /></div><div className="mt-3 max-h-[calc(100dvh-180px)] space-y-1 overflow-y-auto">{filteredKinds.map((kind) => <button key={kind} type="button" onClick={() => { setKind(kind); setContext({ variant: undefined, size: 'md', tone: 'primary', state: 'default' }); setPart('root') }} aria-current={spec.kind === kind ? 'page' : undefined} className={`w-full rounded-lg px-3 py-2.5 text-left text-xs ${spec.kind === kind ? 'bg-white text-black' : 'text-white/50 hover:bg-white/[0.06] hover:text-white'}`}>{LABELS[kind]}</button>)}</div></aside>

        <section className={`${panel} min-w-0 overflow-hidden`} aria-label="Component preview"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3"><div><input aria-label="Component name" value={spec.name} onChange={(event) => updateSpec((current) => ({ ...current, name: event.target.value }))} className="max-w-full bg-transparent text-sm font-medium text-white outline-none" /><div className="mt-1 text-[10px] text-white/35">Token-linked preview · {spec.kind}</div></div><div className="flex gap-2">{(['light', 'dark'] as const).map((theme) => <button key={theme} type="button" onClick={() => document.documentElement.dataset.componentScene = theme} className="rounded-lg border border-white/10 px-2.5 py-1.5 text-[10px] text-white/50">{theme}</button>)}</div></div><div className="flex min-h-[360px] items-center justify-center overflow-auto p-6 sm:min-h-[480px]" style={{ background: document.documentElement.dataset.componentScene === 'dark' ? 'var(--neutral-deep-black)' : 'var(--neutral-background)' }}><PreviewComponent spec={spec} context={context} style={resolved} /></div><div className="border-t border-white/8 p-3"><div className="flex flex-wrap gap-1.5">{STATES.map((state) => <button key={state} type="button" onClick={() => contextUpdate('state', state)} aria-pressed={context.state === state} className={`rounded-md px-2.5 py-1.5 text-[10px] ${context.state === state ? 'bg-white text-black' : 'text-white/45 hover:bg-white/8'}`}>{state}</button>)}</div></div><div className="border-t border-white/8 p-3"><div className="mb-2 flex items-center justify-between"><h2 className="text-xs font-medium text-white/70">Variant matrix</h2><span className="text-[10px] text-white/35">{matrix.length} combinations</span></div><div className="flex max-h-28 flex-wrap gap-1.5 overflow-auto">{matrix.map((choice, index) => <button key={index} type="button" onClick={() => setContext((current) => ({ ...current, ...choice }))} className={`rounded-md border px-2 py-1 text-[9px] ${Object.entries(choice).every(([key, value]) => context[key as keyof ResolveContext] === value) ? 'border-white/20 bg-white/10 text-white' : 'border-white/6 text-white/40 hover:text-white'}`}>{choice.variant} / {choice.size} / {choice.tone}</button>)}</div></div></section>

        <aside className={`${panel} min-w-0 overflow-hidden`} aria-label="Component inspector"><div className="flex border-b border-white/8"><button type="button" onClick={() => setView('inspector')} className={`flex-1 px-3 py-3 text-xs ${view === 'inspector' ? 'text-white' : 'text-white/40'}`}>Inspector</button><button type="button" onClick={() => setView('export')} className={`flex-1 px-3 py-3 text-xs ${view === 'export' ? 'text-white' : 'text-white/40'}`}>Export</button></div>
          {view === 'inspector' ? <div className="space-y-4 p-4"><section><h2 className="text-xs font-medium text-white/75">Anatomy</h2><div className="mt-2 flex flex-wrap gap-1.5">{spec.anatomy.map((name) => <button key={name} type="button" onClick={() => setPart(name)} className={`rounded-md border px-2 py-1 text-[9px] ${part === name ? 'border-white/20 bg-white/10 text-white' : 'border-white/8 text-white/45'}`}>{name}</button>)}</div></section><div className="grid grid-cols-2 gap-2">{(['variant', 'size', 'tone'] as const).map((key) => <label key={key} className="text-[10px] capitalize text-white/45">{key}<select className={`${inputClass} mt-1`} value={context[key] ?? spec.defaults[key]} onChange={(event) => contextUpdate(key, event.target.value)}>{spec.variants[key].map((value) => <option key={value}>{value}</option>)}</select></label>)}</div><section><h2 className="text-xs font-medium text-white/75">Content</h2><label className="mt-2 block text-[10px] text-white/45">Label<input className={`${inputClass} mt-1`} value={spec.content.label ?? ''} onChange={(event) => updateSpec((current) => ({ ...current, content: { ...current.content, label: event.target.value } }))} /></label></section><section><h2 className="text-xs font-medium text-white/75">Selected part: {part}</h2><div className="mt-2 space-y-2">{Object.entries(spec.styles[part]?.base ?? {}).map(([key, value]) => <label key={key} className="block text-[10px] text-white/40">{key}<div className="mt-1 truncate rounded-md border border-white/8 bg-black/20 px-2 py-1.5 font-mono text-[9px] text-white/60">{String(value)}</div></label>)}</div></section><section><div className="flex items-center gap-2"><ShieldCheck className="size-3.5 text-white/45" /><h2 className="text-xs font-medium text-white/75">Accessibility</h2></div><label className="mt-2 block text-[10px] text-white/45">Minimum target<input className={`${inputClass} mt-1`} type="number" min="24" max="512" value={spec.a11y.minTarget} onChange={(event) => updateSpec((current) => ({ ...current, a11y: { ...current.a11y, minTarget: Number(event.target.value) } }))} /></label><ul className="mt-2 space-y-1">{issues.length ? issues.map((issue, index) => <li key={index} className={`text-[10px] ${issue.severity === 'error' ? 'text-rose-300/80' : 'text-amber-200/70'}`}>{issue.severity}: {issue.message}</li>) : <li className="text-[10px] text-emerald-200/70">No accessibility issues detected.</li>}</ul></section><section><h2 className="text-xs font-medium text-white/75">Design tokens</h2><div className="mt-2 max-h-24 space-y-1 overflow-auto">{['color.primary.500', 'radius-md', 'space-4', 'text-sm'].map((key) => <div key={key} className="flex justify-between gap-2 text-[9px]"><span className="text-white/40">{key}</span><span className="truncate text-white/60">{String(tokens[key] ?? 'not linked')}</span></div>)}</div></section></div>
            : <div className="p-3"><div className="flex flex-wrap gap-1">{EXPORT_FORMATS.map((item) => <button key={item} type="button" onClick={() => setFormat(item)} className={`rounded-md px-2 py-1.5 text-[9px] ${format === item ? 'bg-white text-black' : 'text-white/45 hover:bg-white/8'}`}>{item}</button>)}</div><button type="button" onClick={copy} className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-medium text-black">{copied ? <Check className="size-3.5" /> : <Clipboard className="size-3.5" />}{copied ? 'Copied' : 'Copy export'}</button><pre className="mt-3 max-h-[calc(100dvh-260px)] overflow-auto rounded-lg border border-white/8 bg-black/30 p-3 text-[9px] leading-relaxed text-white/60"><code>{exportText}</code></pre></div>}
        </aside>
      </div>
    </main>
  )
}
