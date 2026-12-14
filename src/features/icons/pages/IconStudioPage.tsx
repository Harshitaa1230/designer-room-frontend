import { useEffect, useMemo, useState } from 'react'
import { Check, Clipboard, Download, Search, Upload, Undo2, Redo2, Star } from 'lucide-react'
import { generatePalette } from '@dr/color-engine'
import {
  ICON_CATALOG, ICON_SIZE_PRESETS, dataUri, exportCssIcon, exportFigmaSvg, exportReactIcon,
  exportSvelteIcon, exportVueIcon, normalizeIcon, opticalSizeWarning, parseSvg, searchIcons, toSVG,
} from '@/core/icons'
import type { IconDef, IconStyle } from '@/core/icons'
import { useIconStore } from '@/features/icons/state/useIconStore'
import { usePaletteStore } from '@/features/design-system/state/usePaletteStore'
import { resolveHarmonyConfig } from '@/features/design-system/state/harmony'

type IconExport = 'svg' | 'react' | 'vue' | 'svelte' | 'css' | 'data-uri' | 'sprite' | 'figma'
const exportOptions: IconExport[] = ['svg', 'react', 'vue', 'svelte', 'css', 'data-uri', 'sprite', 'figma']
const panel = 'rounded-2xl border border-white/10 bg-[var(--neutral-deep-black)]'
const control = 'w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-white/30'

function hexContrastRatio(fg: string, bg: string): number | null {
  const lum = (color: string) => {
    if (!/^#[\da-f]{6}$/i.test(color)) return null
    const channels = [1, 3, 5].map((index) => Number.parseInt(color.slice(index, index + 2), 16) / 255).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
  }
  const a = lum(fg), b = lum(bg)
  return a === null || b === null ? null : (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

function exportText(icon: IconDef, style: IconStyle, format: IconExport): string {
  if (format === 'svg' || format === 'figma') return format === 'figma' ? exportFigmaSvg(icon, style) : toSVG(icon, style, { meaningful: true })
  if (format === 'react') return exportReactIcon(icon, style)
  if (format === 'vue') return exportVueIcon(icon, style)
  if (format === 'svelte') return exportSvelteIcon(icon, style)
  if (format === 'css') return exportCssIcon(icon, style)
  if (format === 'data-uri') return dataUri(toSVG(icon, style))
  return `<svg xmlns="http://www.w3.org/2000/svg"><symbol id="${icon.id.replace(/[^a-z\d_-]/gi, '-')}" viewBox="${icon.viewBox}">${icon.nodes.map(({ tag, attrs }) => `<${tag} ${Object.entries(attrs).map(([key, value]) => `${key}="${String(value)}"`).join(' ')}/>`).join('')}</symbol></svg>\n<svg><use href="#${icon.id.replace(/[^a-z\d_-]/gi, '-')}"/></svg>`
}

export function IconStudioPage({ embedded = false }: { embedded?: boolean }) {
  const icon = useIconStore((state) => state.icon)
  const style = useIconStore((state) => state.style)
  const setIcon = useIconStore((state) => state.setIcon)
  const updateStyle = useIconStore((state) => state.updateStyle)
  const undo = useIconStore((state) => state.undo)
  const redo = useIconStore((state) => state.redo)
  const config = usePaletteStore((state) => state.config)
  const paletteConfig = useMemo(() => resolveHarmonyConfig(config), [config])
  const palette = useMemo(() => generatePalette(paletteConfig), [paletteConfig])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [format, setFormat] = useState<IconExport>('svg')
  const [copied, setCopied] = useState(false)
  const [background, setBackground] = useState<'light' | 'dark' | 'pattern'>('light')
  const [meaningful, setMeaningful] = useState(false)
  const [notice, setNotice] = useState('')
  const [customIcons, setCustomIcons] = useState<IconDef[]>([])
  const [favorites, setFavorites] = useState<string[]>([])
  const [showFavorites, setShowFavorites] = useState(false)
  const matches = useMemo(() => searchIcons([...customIcons, ...ICON_CATALOG], query, category === 'all' ? {} : { category }), [customIcons, query, category])
  const categories = useMemo(() => [...new Set(ICON_CATALOG.map((item) => item.category))].sort(), [])
  const markup = useMemo(() => toSVG(icon, style, { meaningful, title: icon.name }), [icon, style, meaningful])
  const exported = useMemo(() => exportText(icon, style, format), [icon, style, format])
  const contrast = hexContrastRatio(style.color, background === 'dark' ? 'var(--heading-primary)' : 'var(--neutral-white)')
  const warning = opticalSizeWarning(style.size)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === '/' && !(event.target instanceof HTMLInputElement)) { event.preventDefault(); document.getElementById('icon-search')?.focus() }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); if (event.shiftKey) redo(); else undo() }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') { event.preventDefault(); redo() }
      if (event.key === '[') updateStyle({ strokeWidth: Math.max(0.25, Number((style.strokeWidth - 0.25).toFixed(2))) })
      if (event.key === ']') updateStyle({ strokeWidth: Math.min(4, Number((style.strokeWidth + 0.25).toFixed(2))) })
      if (event.key === 'Enter' && event.target === document.body) void navigator.clipboard.writeText(markup)
      if (event.shiftKey && event.key === 'Enter' && event.target === document.body) void navigator.clipboard.writeText(exportReactIcon(icon, style))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [icon, markup, redo, style, undo, updateStyle])

  const update = (patch: Partial<IconStyle>) => updateStyle(patch)
  const copy = async () => { try { await navigator.clipboard.writeText(exported); setCopied(true); window.setTimeout(() => setCopied(false), 1300) } catch { setCopied(false) } }
  const download = () => {
    const blob = new Blob([exported], { type: format === 'svg' || format === 'figma' ? 'image/svg+xml' : 'text/plain' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${icon.name}.${format === 'react' ? 'tsx' : format === 'vue' ? 'vue' : format === 'svelte' ? 'svelte' : format === 'css' ? 'css' : format === 'data-uri' ? 'txt' : 'svg'}`
    anchor.click()
    URL.revokeObjectURL(url)
  }
  const upload = async (file?: File) => {
    if (!file) return
    if (file.size > 50 * 1024) { setNotice('SVG uploads are limited to 50 KB.'); return }
    try {
      const custom = normalizeIcon(parseSvg(await file.text(), { name: file.name.replace(/\.svg$/i, ''), id: `custom:${file.name}` }))
      setCustomIcons((current) => [custom, ...current.filter((item) => item.id !== custom.id)])
      setIcon(custom)
      setNotice('SVG sanitized and added to this session.')
    } catch (error) { setNotice(error instanceof Error ? error.message : 'Unable to parse this SVG.') }
  }

  return (
    <main className={`${embedded ? 'h-full min-h-0 overflow-y-auto' : 'min-h-dvh'} bg-[var(--neutral-background)] px-3 pb-6 text-white sm:px-5`}>
      <header className="mx-auto flex max-w-[1700px] flex-wrap items-center justify-between gap-3 border-b border-white/8 py-4"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-xl bg-white text-black"><svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16v16H4zM8 9h8M8 13h5" /></svg></span><div><div className="text-[10px] uppercase tracking-[0.18em] text-white/35">Craftroom / Studio</div><h1 className="mt-0.5 text-lg font-semibold">Icon Studio</h1></div></div><div className="flex items-center gap-2"><button type="button" aria-label="Undo" onClick={undo} className="rounded-lg border border-white/10 p-2 text-white/60 hover:bg-white/8"><Undo2 className="size-4" /></button><button type="button" aria-label="Redo" onClick={redo} className="rounded-lg border border-white/10 p-2 text-white/60 hover:bg-white/8"><Redo2 className="size-4" /></button><label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/60 hover:bg-white/8"><Upload className="size-3.5" />Upload SVG<input className="sr-only" type="file" accept="image/svg+xml,.svg" onChange={(event) => void upload(event.currentTarget.files?.[0])} /></label></div></header>
      {notice && <div role="status" className="mx-auto mt-3 max-w-[1700px] rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white/60">{notice}<button type="button" onClick={() => setNotice('')} className="float-right">Dismiss</button></div>}
      <div className="mx-auto grid max-w-[1700px] gap-3 py-3 xl:grid-cols-[260px_minmax(0,1fr)_320px]">
        <aside className={`${panel} min-w-0 p-3`} aria-label="Icon library"><label className="relative block"><Search className="absolute left-3 top-2.5 size-3.5 text-white/30" /><input id="icon-search" className={`${control} pl-9 text-xs`} placeholder="Search icons · press /" value={query} onChange={(event) => setQuery(event.target.value)} /></label><div className="mt-3 flex gap-1 overflow-x-auto pb-1"><button type="button" onClick={() => { setCategory('all'); setShowFavorites(false) }} className={`shrink-0 rounded-md px-2 py-1.5 text-[9px] ${category === 'all' && !showFavorites ? 'bg-white text-black' : 'text-white/45'}`}>All</button><button type="button" aria-label="Show favorites" onClick={() => setShowFavorites(true)} className={`shrink-0 rounded-md px-2 py-1.5 text-[9px] ${showFavorites ? 'bg-white text-black' : 'text-white/45'}`}><Star className="inline size-3" /> Saved</button>{categories.map((item) => <button key={item} type="button" onClick={() => { setCategory(item); setShowFavorites(false) }} className={`shrink-0 rounded-md px-2 py-1.5 text-[9px] ${category === item ? 'bg-white text-black' : 'text-white/45'}`}>{item}</button>)}</div><div role="grid" aria-label="Icons" className="mt-2 grid max-h-[calc(100dvh-260px)] grid-cols-4 gap-1 overflow-auto">{(showFavorites ? matches.filter((item) => favorites.includes(item.id)) : matches).map((item) => <button key={item.id} type="button" role="gridcell" aria-label={`${item.name}${favorites.includes(item.id) ? ', saved' : ''}. Shift-click to save`} aria-selected={item.id === icon.id} onClick={(event) => { if (event.shiftKey) setFavorites((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id]); else setIcon(item) }} onKeyDown={(event) => { if (event.key === 'Enter') setIcon(item); if (event.key === ' ') { event.preventDefault(); setFavorites((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id]) } }} className={`group relative flex aspect-square items-center justify-center rounded-lg border ${item.id === icon.id ? 'border-white/25 bg-white/10 text-white' : 'border-transparent text-white/45 hover:border-white/10 hover:bg-white/[0.04] hover:text-white'}`}><span aria-hidden="true" dangerouslySetInnerHTML={{ __html: toSVG(item, { ...style, size: 22, color: 'currentColor' }) }} /><span className="pointer-events-none absolute bottom-0 left-0 right-0 truncate bg-black/75 px-1 py-0.5 text-center text-[8px] opacity-0 group-hover:opacity-100">{item.name}</span><span className="absolute right-1 top-1 text-[7px] text-white/50">{favorites.includes(item.id) ? '★' : item.set}</span></button>)}</div><div className="mt-2 flex items-center justify-between text-[9px] text-white/30"><span>{matches.length} icons in the local catalog · shift-click to save</span><span>ISC</span></div></aside>

        <section className={`${panel} min-w-0 overflow-hidden`} aria-label="Icon preview"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3"><div><h2 className="text-sm font-medium">{icon.name}</h2><p className="mt-1 text-[10px] text-white/35">{icon.set} · {icon.license} · {icon.category}</p></div><div className="flex items-center gap-1 rounded-lg border border-white/8 p-1">{(['light', 'dark', 'pattern'] as const).map((item) => <button key={item} type="button" onClick={() => setBackground(item)} className={`rounded-md px-2 py-1.5 text-[9px] capitalize ${background === item ? 'bg-white/12 text-white' : 'text-white/40'}`}>{item}</button>)}</div></div><div className={`flex min-h-[320px] flex-col items-center justify-center gap-8 p-6 sm:min-h-[420px] ${background === 'dark' ? 'bg-[var(--neutral-deep-black)]' : background === 'pattern' ? 'bg-[radial-gradient(#7773_1px,transparent_1px)] [background-size:12px_12px]' : 'bg-[var(--neutral-background)]'}`}><div className="flex items-center justify-center" style={{ color: style.color }} dangerouslySetInnerHTML={{ __html: markup }} /><div className="flex flex-wrap items-end justify-center gap-7" style={{ color: style.color }}>{[16, 24, 32, 48].map((size) => <div key={size} className="flex flex-col items-center gap-2"><span dangerouslySetInnerHTML={{ __html: toSVG(icon, { ...style, size, unit: 'px' }) }} /><span className="text-[9px] text-slate-500">{size}px</span></div>)}</div></div><div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 px-4 py-3 text-[10px] text-white/40"><span>ViewBox {icon.viewBox} · {icon.nodes.length} SVG nodes</span><span className={contrast !== null && contrast < 3 ? 'text-amber-200' : 'text-emerald-200/60'}>Graphic contrast {contrast?.toFixed(2) ?? '—'}:1 {contrast !== null && contrast < 3 ? '(below 3:1)' : ''}</span></div><div className="grid gap-4 border-t border-white/8 p-4 sm:grid-cols-2"><div className="flex min-h-24 items-center justify-center rounded-xl bg-white/[0.03]"><button type="button" className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs text-white"><span dangerouslySetInnerHTML={{ __html: toSVG(icon, { ...style, size: 16, unit: 'px', color: 'currentColor' }) }} />Continue</button></div><div className="flex min-h-24 items-center justify-center rounded-xl bg-white/[0.03]"><label className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-xs text-white/55"><span dangerouslySetInnerHTML={{ __html: toSVG(icon, { ...style, size: 16, unit: 'px', color: 'currentColor' }) }} />Search<input aria-label="Icon input preview" className="w-20 bg-transparent outline-none" /></label></div></div></section>

        <aside className={`${panel} min-w-0 overflow-hidden`} aria-label="Icon controls and export"><div className="space-y-4 p-4"><section><div className="mb-3 flex items-center justify-between"><h2 className="text-xs font-medium text-white/75">Size</h2><span className="text-[10px] text-white/40">{style.size}{style.unit}</span></div><input aria-label="Icon size" className="w-full accent-white" type="range" min="8" max="128" value={style.size} onChange={(event) => update({ size: Number(event.target.value) })} /><div className="mt-2 flex flex-wrap gap-1">{ICON_SIZE_PRESETS.map((size) => <button key={size} type="button" onClick={() => update({ size })} className={`rounded-md px-2 py-1 text-[9px] ${style.size === size ? 'bg-white text-black' : 'border border-white/8 text-white/45'}`}>{size}</button>)}</div>{warning && <p className="mt-2 text-[9px] text-amber-200/70">{warning}</p>}<select aria-label="Icon size unit" className={`${control} mt-2 text-xs`} value={style.unit} onChange={(event) => update({ unit: event.target.value as IconStyle['unit'] })}><option value="px">Pixels</option><option value="rem">Rem</option><option value="em">Em</option></select></section>
          <section><div className="mb-2 flex items-center justify-between"><h2 className="text-xs font-medium text-white/75">Stroke</h2><span className="text-[10px] text-white/40">{style.strokeWidth}</span></div><input aria-label="Stroke width" className="w-full accent-white" type="range" min="0.25" max="4" step="0.25" value={style.strokeWidth} disabled={icon.style === 'fill'} onChange={(event) => update({ strokeWidth: Number(event.target.value) })} /><div className="mt-2 grid grid-cols-2 gap-2"><select aria-label="Stroke cap" className={`${control} text-[10px]`} value={style.strokeLinecap} onChange={(event) => update({ strokeLinecap: event.target.value as IconStyle['strokeLinecap'] })}><option value="round">Round cap</option><option value="square">Square cap</option><option value="butt">Butt cap</option></select><select aria-label="Stroke join" className={`${control} text-[10px]`} value={style.strokeLinejoin} onChange={(event) => update({ strokeLinejoin: event.target.value as IconStyle['strokeLinejoin'] })}><option value="round">Round join</option><option value="miter">Miter join</option><option value="bevel">Bevel join</option></select></div><label className="mt-2 flex items-center gap-2 text-[10px] text-white/45"><input type="checkbox" checked={style.absoluteStroke} onChange={(event) => update({ absoluteStroke: event.target.checked })} disabled={icon.style === 'fill'} className="accent-white" />Keep stroke visually consistent at any size</label></section>
          <section><h2 className="mb-2 text-xs font-medium text-white/75">Color</h2><div className="flex flex-wrap gap-2">{Object.entries(palette.primary).filter(([key]) => ['400', '500', '600', '700'].includes(key)).map(([shade, color]) => <button key={shade} type="button" aria-label={`Primary ${shade} ${color}`} onClick={() => update({ color })} className="size-6 rounded-md border border-white/15" style={{ backgroundColor: color }} />)}<label className="flex size-6 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-white/15"><input aria-label="Custom icon color" type="color" value={/^#[\da-f]{6}$/i.test(style.color) ? style.color : 'var(--heading-primary)'} onChange={(event) => update({ color: event.target.value })} className="size-8 cursor-pointer" /></label></div><div className="mt-2 flex gap-2"><button type="button" onClick={() => update({ color: 'currentColor' })} className={`rounded-md border px-2 py-1 text-[9px] ${style.color === 'currentColor' ? 'border-white/25 text-white' : 'border-white/8 text-white/45'}`}>currentColor</button><button type="button" onClick={() => update({ fill: style.fill === 'none' ? style.color : 'none' })} className="rounded-md border border-white/8 px-2 py-1 text-[9px] text-white/45">{style.fill === 'none' ? 'Stroke' : 'Filled'}</button></div><label className="mt-3 block text-[10px] text-white/45">Opacity · {style.opacity.toFixed(2)}<input aria-label="Icon opacity" className="mt-1 w-full accent-white" type="range" min="0" max="1" step="0.01" value={style.opacity} onChange={(event) => update({ opacity: Number(event.target.value) })} /></label><label className="mt-2 flex items-center gap-2 text-[10px] text-white/45"><input type="checkbox" checked={meaningful} onChange={(event) => setMeaningful(event.target.checked)} className="accent-white" />Meaningful icon (adds title)</label></section>
          <section><h2 className="mb-2 text-xs font-medium text-white/75">Transform</h2><div className="grid grid-cols-4 gap-1">{[0, 90, 180, 270].map((rotate) => <button key={rotate} type="button" onClick={() => update({ rotate })} className={`rounded-md border py-1.5 text-[9px] ${style.rotate === rotate ? 'border-white/20 bg-white/10 text-white' : 'border-white/8 text-white/45'}`}>{rotate}°</button>)}</div><div className="mt-2 grid grid-cols-2 gap-2">{(['h', 'v'] as const).map((axis) => <label key={axis} className="flex items-center gap-2 text-[10px] text-white/45"><input type="checkbox" checked={style.flip[axis]} onChange={(event) => update({ flip: { ...style.flip, [axis]: event.target.checked } })} className="accent-white" />Flip {axis === 'h' ? 'horizontal' : 'vertical'}</label>)}</div></section>
          <section className="border-t border-white/8 pt-4"><div className="flex flex-wrap gap-1">{exportOptions.map((option) => <button key={option} type="button" onClick={() => setFormat(option)} className={`rounded-md px-2 py-1.5 text-[9px] uppercase ${format === option ? 'bg-white text-black' : 'text-white/45 hover:bg-white/8'}`}>{option}</button>)}</div><div className="mt-2 flex gap-2"><button type="button" onClick={() => void copy()} className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-medium text-black">{copied ? <Check className="size-3.5" /> : <Clipboard className="size-3.5" />}{copied ? 'Copied' : 'Copy'}</button><button type="button" aria-label="Download icon" onClick={download} className="rounded-lg border border-white/10 px-3 text-white/65"><Download className="size-4" /></button></div><pre className="mt-3 max-h-40 overflow-auto rounded-lg border border-white/8 bg-black/30 p-2 text-[9px] leading-relaxed text-white/50"><code>{exported}</code></pre><p className="mt-2 text-[9px] text-white/35">{icon.set} icons · {icon.license} license</p></section></div></aside>
      </div>
    </main>
  )
}
