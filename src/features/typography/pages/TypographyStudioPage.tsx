import { useEffect, useMemo, useState } from 'react'
import { ArrowDownToLine, CaseSensitive, Check, Clipboard, Redo2, RotateCcw, Undo2 } from 'lucide-react'
import { buildScale, autoLineHeight, autoTracking, toClamp } from '@/core/typography'
import type { FontSlot, TypographyRole } from '@/core/typography'
import { useTypographyStore } from '@/features/typography/state/useTypographyStore'

const panel = 'rounded-2xl border border-white/10 bg-[var(--neutral-deep-black)]'
const roleNames: Record<TypographyRole, string> = {
  display: 'Display', h1: 'Heading 1', h2: 'Heading 2', h3: 'Heading 3', body: 'Body',
  bodySmall: 'Small body', label: 'Label', caption: 'Caption', button: 'Button',
}

function inputClass() {
  return 'w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-white/30'
}

export function TypographyStudioPage({ embedded = false }: { embedded?: boolean }) {
  const config = useTypographyStore((state) => state.config)
  const updateConfig = useTypographyStore((state) => state.updateConfig)
  const undo = useTypographyStore((state) => state.undo)
  const redo = useTypographyStore((state) => state.redo)
  const [copied, setCopied] = useState(false)
  const [selectedRole, setSelectedRole] = useState<TypographyRole>('body')
  const scale = useMemo(() => buildScale(config.scale), [config.scale])
  const stepSize = (step: number) => scale.find((item) => item.step === step)?.px ?? config.scale.base * config.scale.ratio ** step

  useEffect(() => {
    const families = [...new Set([config.fonts.heading.family, config.fonts.body.family])]
      .filter((family) => !['Inter', 'Arial', 'Georgia', 'system-ui', 'ui-sans-serif'].includes(family))
    if (!families.length) return
    const id = 'typography-studio-google-fonts'
    document.getElementById(id)?.remove()
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?${families.map((family) => `family=${encodeURIComponent(family).replace(/%20/g, '+')}:wght@400;500;600;700`).join('&')}&display=swap`
    document.head.append(link)
    return () => link.remove()
  }, [config.fonts.heading.family, config.fonts.body.family])

  const exportCss = () => {
    const vars = scale.map(({ step, px, rem }) => `  --type-step-${step < 0 ? `minus-${Math.abs(step)}` : step}: ${rem}rem; /* ${px}px */`)
    const roles = Object.entries(config.roles).map(([role, value]) => {
      const size = stepSize(value.step)
      const lineHeight = value.lineHeight !== undefined && (value.manualLineHeight || !config.autoRules.lineHeight) ? value.lineHeight : config.autoRules.lineHeight ? autoLineHeight(size) : 1.5
      const tracking = value.letterSpacing !== undefined && (value.manualTracking || !config.autoRules.letterSpacing) ? value.letterSpacing : config.autoRules.letterSpacing ? autoTracking(size, value.uppercase) : 0
      return `  --type-${role}: ${size.toFixed(2)}px;\n  --type-${role}-line-height: ${lineHeight};\n  --type-${role}-tracking: ${tracking}em;`
    })
    const css = `:root {\n${vars.join('\n')}\n${roles.join('\n')}\n}`
    void navigator.clipboard.writeText(css).then(() => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    })
  }

  const setFont = (slot: FontSlot, family: string) => updateConfig((current) => ({
    ...current,
    fonts: { ...current.fonts, [slot]: { ...current.fonts[slot], family, source: 'google' } },
  }))

  return (
    <main className={`${embedded ? 'h-full min-h-0 overflow-y-auto' : 'min-h-dvh'} bg-[var(--neutral-background)] px-4 pb-10 text-white sm:px-6 lg:px-10`}>
      <header className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 border-b border-white/8 py-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white text-black"><CaseSensitive className="size-5" /></span>
          <div><div className="text-[10px] uppercase tracking-[0.18em] text-white/35">Craftroom / Studio</div><h1 className="mt-1 text-lg font-semibold tracking-tight">Typography Studio</h1></div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={undo} aria-label="Undo" className="rounded-lg border border-white/10 p-2 text-white/65 hover:bg-white/8"><Undo2 className="size-4" /></button>
          <button type="button" onClick={redo} aria-label="Redo" className="rounded-lg border border-white/10 p-2 text-white/65 hover:bg-white/8"><Redo2 className="size-4" /></button>
          <button type="button" onClick={exportCss} className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-black hover:bg-white/85">{copied ? <Check className="size-4" /> : <Clipboard className="size-4" />}{copied ? 'Copied CSS' : 'Copy CSS'}</button>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-5 py-5 xl:grid-cols-[minmax(0,1fr)_330px]">
        <section className="min-w-0 space-y-5" aria-label="Typography preview">
          <div className={`${panel} overflow-hidden`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-5 py-4">
              <div><h2 className="text-sm font-medium">Type specimen</h2><p className="mt-1 text-xs text-white/40">A live preview of your roles, fonts, and scale.</p></div>
              <label className="flex items-center gap-2 text-xs text-white/55"><input type="checkbox" checked={config.fluid.enabled} onChange={(event) => updateConfig((current) => ({ ...current, fluid: { ...current.fluid, enabled: event.target.checked } }))} className="accent-white" /> Fluid sizing</label>
            </div>
            <div className="divide-y divide-white/7 px-5">
              {(Object.keys(roleNames) as TypographyRole[]).map((role) => {
                const settings = config.roles[role]
                const size = stepSize(settings.step)
                const fluid = config.fluid.overrides[role] ?? { minPx: Number((size * 0.8).toFixed(2)), maxPx: Number((size * 1.2).toFixed(2)) }
                const font = config.fonts[settings.font]
                const family = font.family === 'Inter' ? 'Inter, ui-sans-serif, system-ui, sans-serif' : `'${font.family}', ui-sans-serif, system-ui, sans-serif`
                const lineHeight = settings.lineHeight !== undefined && (settings.manualLineHeight || !config.autoRules.lineHeight) ? settings.lineHeight : config.autoRules.lineHeight ? autoLineHeight(size) : 1.5
                const tracking = settings.letterSpacing !== undefined && (settings.manualTracking || !config.autoRules.letterSpacing) ? settings.letterSpacing : config.autoRules.letterSpacing ? autoTracking(size, settings.uppercase) : 0
                const fontSize = config.fluid.enabled ? toClamp(fluid.minPx, fluid.maxPx, config.fluid.minVw, config.fluid.maxVw) : `${size}px`
                return <div key={role} className="grid gap-2 py-4 sm:grid-cols-[110px_minmax(0,1fr)_80px] sm:items-center">
                  <button type="button" onClick={() => setSelectedRole(role)} aria-pressed={selectedRole === role} className={`text-left ${selectedRole === role ? 'text-white' : 'text-white/65'}`}><div className="text-xs font-medium">{roleNames[role]}</div><div className="mt-1 text-[10px] text-white/35">{settings.font} · {settings.weight}</div></button>
                  <button type="button" onClick={() => setSelectedRole(role)} className="min-w-0 break-words text-left text-white" style={{ fontFamily: family, fontSize, lineHeight, letterSpacing: `${tracking}em`, fontWeight: settings.weight }}>{role === 'display' ? 'Design with intention.' : role === 'body' ? 'Typography gives every interface its voice. Build a clear hierarchy that feels comfortable at every size.' : 'The quick brown fox jumps over the lazy dog.'}</button>
                  <div className="text-left text-[10px] tabular-nums text-white/35 sm:text-right">{size.toFixed(1)} px</div>
                </div>
              })}
            </div>
          </div>
          <div className={`${panel} p-5`}>
            <div className="flex items-center justify-between gap-3"><div><h2 className="text-sm font-medium">Type scale</h2><p className="mt-1 text-xs text-white/40">Each step grows by the selected ratio.</p></div><span className="text-xs tabular-nums text-white/45">{config.scale.ratio.toFixed(3)}×</span></div>
            <div className="mt-5 flex min-h-28 items-end gap-2 overflow-x-auto pb-1">{scale.map(({ step, px, rem }) => <div key={step} className="flex min-w-14 flex-1 flex-col items-center gap-2"><div className="max-w-full truncate text-white" style={{ fontSize: `${Math.min(px, 44)}px`, lineHeight: 1 }}>Aa</div><div className="text-center text-[9px] leading-4 text-white/40">{step > 0 ? `+${step}` : step}<br />{px}px</div><div className="h-px w-full bg-white/10" title={`${rem}rem`} /></div>)}</div>
          </div>
        </section>

        <aside className="space-y-4" aria-label="Typography settings">
          <section className={`${panel} space-y-4 p-4`}>
            <div><h2 className="text-sm font-medium">Selected role</h2><p className="mt-1 text-xs text-white/40">Tune the active text style in the specimen.</p></div>
            <label className="block text-xs text-white/55">Role<select className={`${inputClass()} mt-1.5`} value={selectedRole} onChange={(event) => setSelectedRole(event.target.value as TypographyRole)}>{Object.entries(roleNames).map(([role, name]) => <option key={role} value={role}>{name}</option>)}</select></label>
            <label className="block text-xs text-white/55">Scale step<select className={`${inputClass()} mt-1.5`} value={config.roles[selectedRole].step} onChange={(event) => updateConfig((current) => ({ ...current, roles: { ...current.roles, [selectedRole]: { ...current.roles[selectedRole], step: Number(event.target.value) } } }))}>{scale.map(({ step, px }) => <option key={step} value={step}>{step > 0 ? `+${step}` : step} · {px.toFixed(1)}px</option>)}</select></label>
            <label className="block text-xs text-white/55">Font slot<select className={`${inputClass()} mt-1.5`} value={config.roles[selectedRole].font} onChange={(event) => updateConfig((current) => ({ ...current, roles: { ...current.roles, [selectedRole]: { ...current.roles[selectedRole], font: event.target.value as FontSlot } } }))}>{(['heading', 'body', 'mono'] as FontSlot[]).map((slot) => <option key={slot} value={slot}>{slot}</option>)}</select></label>
            <label className="block text-xs text-white/55">Weight <span className="float-right tabular-nums">{config.roles[selectedRole].weight}</span><input className="mt-2 w-full accent-white" type="range" min="100" max="900" step="100" value={config.roles[selectedRole].weight} onChange={(event) => updateConfig((current) => ({ ...current, roles: { ...current.roles, [selectedRole]: { ...current.roles[selectedRole], weight: Number(event.target.value) } } }))} /></label>
            <label className="flex items-center justify-between text-xs text-white/60">Manual line height<input type="checkbox" checked={Boolean(config.roles[selectedRole].manualLineHeight)} onChange={(event) => updateConfig((current) => ({ ...current, roles: { ...current.roles, [selectedRole]: { ...current.roles[selectedRole], manualLineHeight: event.target.checked, lineHeight: event.target.checked ? current.roles[selectedRole].lineHeight ?? 1.4 : undefined } } }))} className="accent-white" /></label>
            {config.roles[selectedRole].manualLineHeight && <label className="block text-xs text-white/55">Line height<input className={`${inputClass()} mt-1.5`} type="number" min="0.8" max="2.5" step="0.05" value={config.roles[selectedRole].lineHeight ?? 1.4} onChange={(event) => updateConfig((current) => ({ ...current, roles: { ...current.roles, [selectedRole]: { ...current.roles[selectedRole], lineHeight: Number(event.target.value) } } }))} /></label>}
            <label className="flex items-center justify-between text-xs text-white/60">Manual letter spacing<input type="checkbox" checked={Boolean(config.roles[selectedRole].manualTracking)} onChange={(event) => updateConfig((current) => ({ ...current, roles: { ...current.roles, [selectedRole]: { ...current.roles[selectedRole], manualTracking: event.target.checked, letterSpacing: event.target.checked ? current.roles[selectedRole].letterSpacing ?? 0 : undefined } } }))} className="accent-white" /></label>
            {config.roles[selectedRole].manualTracking && <label className="block text-xs text-white/55">Letter spacing (em)<input className={`${inputClass()} mt-1.5`} type="number" min="-0.2" max="0.2" step="0.005" value={config.roles[selectedRole].letterSpacing ?? 0} onChange={(event) => updateConfig((current) => ({ ...current, roles: { ...current.roles, [selectedRole]: { ...current.roles[selectedRole], letterSpacing: Number(event.target.value) } } }))} /></label>}
          </section>
          <section className={`${panel} space-y-4 p-4`}>
            <div><h2 className="text-sm font-medium">Font families</h2><p className="mt-1 text-xs text-white/40">Enter a Google Fonts family or a local system font.</p></div>
            {(['heading', 'body', 'mono'] as FontSlot[]).map((slot) => <label key={slot} className="block text-xs text-white/55"><span className="mb-1.5 block capitalize">{slot}</span><input className={inputClass()} value={config.fonts[slot].family} onChange={(event) => setFont(slot, event.target.value)} placeholder="e.g. DM Sans" /></label>)}
            <p className="text-[10px] leading-relaxed text-white/30">Google Fonts load in the preview when available. System fonts work without a network connection.</p>
          </section>
          {config.fluid.enabled && <section className={`${panel} space-y-4 p-4`}>
            <div><h2 className="text-sm font-medium">Fluid sizing</h2><p className="mt-1 text-xs text-white/40">Sizes adapt between these viewport widths.</p></div>
            <div className="grid grid-cols-2 gap-3">{(['minVw', 'maxVw'] as const).map((key) => <label key={key} className="text-xs text-white/55">{key === 'minVw' ? 'Minimum' : 'Maximum'} viewport<input className={`${inputClass()} mt-1.5`} type="number" min="240" max="6000" value={config.fluid[key]} onChange={(event) => updateConfig((current) => ({ ...current, fluid: { ...current.fluid, [key]: Number(event.target.value) } }))} /></label>)}</div>
            <label className="block text-xs text-white/55">{roleNames[selectedRole]} minimum size<input className={`${inputClass()} mt-1.5`} type="number" min="1" max="512" value={config.fluid.overrides[selectedRole]?.minPx ?? Number((stepSize(config.roles[selectedRole].step) * 0.8).toFixed(2))} onChange={(event) => updateConfig((current) => ({ ...current, fluid: { ...current.fluid, overrides: { ...current.fluid.overrides, [selectedRole]: { minPx: Number(event.target.value), maxPx: current.fluid.overrides[selectedRole]?.maxPx ?? Number((stepSize(current.roles[selectedRole].step) * 1.2).toFixed(2)) } } } }))} /></label>
            <label className="block text-xs text-white/55">{roleNames[selectedRole]} maximum size<input className={`${inputClass()} mt-1.5`} type="number" min="1" max="1280" value={config.fluid.overrides[selectedRole]?.maxPx ?? Number((stepSize(config.roles[selectedRole].step) * 1.2).toFixed(2))} onChange={(event) => updateConfig((current) => ({ ...current, fluid: { ...current.fluid, overrides: { ...current.fluid.overrides, [selectedRole]: { minPx: current.fluid.overrides[selectedRole]?.minPx ?? Number((stepSize(current.roles[selectedRole].step) * 0.8).toFixed(2)), maxPx: Number(event.target.value) } } } }))} /></label>
            <div className="grid grid-cols-4 gap-1 border-t border-white/8 pt-3 text-center">{[360, 768, 1024, 1440].map((vw) => { const values = config.fluid.overrides[selectedRole] ?? { minPx: stepSize(config.roles[selectedRole].step) * 0.8, maxPx: stepSize(config.roles[selectedRole].step) * 1.2 }; const px = vw <= config.fluid.minVw ? values.minPx : vw >= config.fluid.maxVw ? values.maxPx : values.minPx + ((values.maxPx - values.minPx) * (vw - config.fluid.minVw)) / (config.fluid.maxVw - config.fluid.minVw); return <div key={vw}><div className="text-[9px] text-white/35">{vw}px</div><div className="mt-1 text-[10px] text-white/65">{px.toFixed(1)}px</div></div> })}</div>
          </section>}
          <section className={`${panel} space-y-4 p-4`}>
            <div><h2 className="text-sm font-medium">Scale settings</h2><p className="mt-1 text-xs text-white/40">Set the base size and the distance between steps.</p></div>
            <label className="block text-xs text-white/55">Base size <span className="float-right tabular-nums">{config.scale.base}px</span><input className="mt-2 w-full accent-white" type="range" min="12" max="24" value={config.scale.base} onChange={(event) => updateConfig((current) => ({ ...current, scale: { ...current.scale, base: Number(event.target.value) } }))} /></label>
            <label className="block text-xs text-white/55">Scale ratio<select className={`${inputClass()} mt-2`} value={config.scale.ratio} onChange={(event) => updateConfig((current) => ({ ...current, scale: { ...current.scale, ratio: Number(event.target.value) } }))}><option value="1.125">Minor second · 1.125</option><option value="1.2">Minor third · 1.2</option><option value="1.25">Major third · 1.25</option><option value="1.333">Perfect fourth · 1.333</option><option value="1.414">Augmented fourth · 1.414</option><option value="1.5">Perfect fifth · 1.5</option><option value="1.618">Golden ratio · 1.618</option></select></label>
            <div className="grid grid-cols-2 gap-3"><label className="text-xs text-white/55">Steps up<input className={`${inputClass()} mt-1.5`} type="number" min="1" max="12" value={config.scale.stepsUp} onChange={(event) => updateConfig((current) => ({ ...current, scale: { ...current.scale, stepsUp: Math.max(1, Math.min(12, Number(event.target.value) || 1)) } }))} /></label><label className="text-xs text-white/55">Steps down<input className={`${inputClass()} mt-1.5`} type="number" min="1" max="12" value={config.scale.stepsDown} onChange={(event) => updateConfig((current) => ({ ...current, scale: { ...current.scale, stepsDown: Math.max(1, Math.min(12, Number(event.target.value) || 1)) } }))} /></label></div>
          </section>
          <section className={`${panel} space-y-3 p-4`}>
            <div><h2 className="text-sm font-medium">Automatic rhythm</h2><p className="mt-1 text-xs text-white/40">Comfortable line height and tracking based on size.</p></div>
            {(['lineHeight', 'letterSpacing'] as const).map((rule) => <label key={rule} className="flex items-center justify-between gap-2 text-xs text-white/65"><span>{rule === 'lineHeight' ? 'Line height' : 'Letter spacing'}</span><input type="checkbox" checked={config.autoRules[rule]} onChange={(event) => updateConfig((current) => ({ ...current, autoRules: { ...current.autoRules, [rule]: event.target.checked } }))} className="accent-white" /></label>)}
            <button type="button" onClick={() => useTypographyStore.getState().reset()} className="mt-2 inline-flex items-center gap-2 text-xs text-white/45 hover:text-white"><RotateCcw className="size-3.5" />Reset typography</button>
          </section>
        </aside>
      </div>
      <footer className="mx-auto flex max-w-[1500px] items-center justify-between border-t border-white/8 py-4 text-[10px] text-white/30"><span>Typography Studio</span><span className="inline-flex items-center gap-1"><ArrowDownToLine className="size-3" />Local preview · CSS export</span></footer>
    </main>
  )
}
