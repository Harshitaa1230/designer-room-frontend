import type { CSSProperties } from 'react'
import { SAMPLE_PRIMARY } from '@/features/design-system/mock'
import { useColorStore } from '@/features/design-system/state/useColorStore'
import { readableTextColor } from '@/lib/palette/palette'

const SURFACE = 'rounded-xl border p-3'

const CHART_COLORS = [
  ['Primary', SAMPLE_PRIMARY],
  ['Secondary', '#FF8D64'],
  ['Accent', '#D24900'],
  ['Success', '#FFD0BF'],
  ['Warning', '#FFE5DC'],
  ['Error', '#FF8D64'],
  ['Info', '#FFF2ED'],
] as const

const SEMANTIC_COLORS = [
  ['success', '#FFD0BF', '#431100'],
  ['warning', '#FFE5DC', '#431100'],
  ['error', '#FF8D64', '#FFFFFF'],
  ['info', '#FFF2ED', '#431100'],
] as const

function ThemeSample({ mode }: { mode: 'light' | 'dark' }) {
  const dark = mode === 'dark'
  const background = dark ? '#250600' : '#FFF2ED'
  const surface = dark ? '#431100' : '#FFE5DC'
  const inset = dark ? '#712300' : '#FFD0BF'
  const text = dark ? '#FFF2ED' : '#250600'
  const secondaryText = dark ? '#FFB49A' : '#A33600'
  const border = dark ? '#A33600' : '#FFB49A'
  const primary = '#D24900'
  const secondary = '#FF8D64'
  const buttonText = '#FFFFFF'
  const secondaryButtonText = '#250600'
  const errorColor = '#FF8D64'

  return (
    <section className="min-w-0 flex-1 rounded-xl border p-3" style={{ background, borderColor: border, color: text }} aria-label={`${mode} interface preview`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold">{mode === 'dark' ? 'Dark theme' : 'Light theme'}</h3>
        <span className="text-[10px] uppercase tracking-wider" style={{ color: secondaryText }}>Component sample</span>
      </div>

      <div className="space-y-2.5">
        <div className={`${SURFACE} flex items-center justify-between gap-3`} style={{ background: surface, borderColor: border }}>
          <div className="min-w-0">
            <p className="text-xs font-semibold" style={{ color: text }}>Workspace settings</p>
            <p className="mt-1 text-[11px]" style={{ color: secondaryText }}>Manage your project and team.</p>
          </div>
          <button type="button" disabled className="shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-[filter,box-shadow] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2" style={{ background: primary, color: buttonText, outlineColor: primary, '--tw-ring-color': SAMPLE_PRIMARY, '--tw-ring-offset-color': surface } as CSSProperties}>
            Save changes
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" disabled className="rounded-lg px-2.5 py-1.5 text-[11px] font-medium" style={{ background: secondary, color: secondaryButtonText }}>Cancel</button>
          {SEMANTIC_COLORS.map(([name, color, labelColor]) => <span key={name} className="rounded-full px-2 py-1 text-[10px] font-medium" style={{ background: color, color: labelColor }}>{name[0]!.toUpperCase() + name.slice(1)}</span>)}
        </div>

        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1 rounded-lg border px-2.5 py-2 text-[11px]" style={{ background: inset, borderColor: primary, color: secondaryText, boxShadow: `0 0 0 2px color-mix(in oklab, ${primary} 33%, transparent)` }}>
            Focused input · email@example.com
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled className="rounded-lg border px-2.5 py-1.5 text-[10px] font-medium" style={{ background: surface, borderColor: border, color: secondaryText }}>Disabled</button>
          <button type="button" disabled className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-medium" style={{ background: primary, color: buttonText }}>
            <span className="size-2 animate-spin rounded-full border border-current border-r-transparent" aria-hidden="true" />Saving
          </button>
        </div>

        <div className="rounded-lg border px-2.5 py-2" style={{ background: surface, borderColor: errorColor }}>
          <p className="text-[10px] font-medium" style={{ color: text }}>Email address</p>
          <p className="mt-1 text-[10px]" style={{ color: errorColor }}>Enter a valid email address.</p>
        </div>

        <div role="img" aria-label="Sample data chart using six palette colors" className="flex h-14 items-end gap-1.5 rounded-lg border p-2" style={{ background: surface, borderColor: border }}>
          {[SAMPLE_PRIMARY, secondary, primary, '#FFD0BF', '#FFE5DC', '#FFF2ED'].map((color, index) => (
            <div key={`${color}-${index}`} className="min-w-0 flex-1 rounded-t-sm" style={{ height: `${30 + ((index * 23) % 55)}%`, background: color }} title={`Series ${index + 1}: ${color}`} />
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 border-t pt-2.5" style={{ borderColor: border }} aria-label="Chart color tokens">
        {CHART_COLORS.map(([label, color]) => (
          <span key={label} className="inline-flex items-center gap-1 text-[10px]" style={{ color: secondaryText }}>
            <span className="size-2 rounded-sm" style={{ background: color }} aria-hidden="true" />{label}
          </span>
        ))}
      </div>
    </section>
  )
}

export function InterfacePreview() {
  const primary = useColorStore((state) => state.primary)
  const pillText = readableTextColor(primary)

  return (
    <section className="mt-4 rounded-2xl border border-white/10 bg-black/15 p-3 sm:p-4" aria-labelledby="interface-preview-title">
      <span
        data-testid="primary-pill"
        className="inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold"
        style={{ background: primary, color: pillText }}
      >
        Primary · {primary}
      </span>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="interface-preview-title" className="text-sm font-semibold">Interface preview</h2>
          <p className="mt-0.5 text-[11px] text-white/60">Real component pairs, contrast, and chart colors.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <label className="sr-only" htmlFor="interface-theme">Theme previews</label>
          <select id="interface-theme" value="both" disabled className="rounded-lg border border-white/15 bg-neutral-900 px-2 py-1.5 text-xs text-white">
            <option value="both">Light + dark</option><option value="light">Light</option><option value="dark">Dark</option>
          </select>
          <label className="sr-only" htmlFor="vision-simulation">Color vision simulation</label>
          <select id="vision-simulation" value="normal" disabled className="rounded-lg border border-white/15 bg-neutral-900 px-2 py-1.5 text-xs text-white">
            <option value="normal">Normal vision</option><option value="protan">Protanopia</option><option value="deutan">Deuteranopia</option><option value="tritan">Tritanopia</option>
          </select>
          <label className="sr-only" htmlFor="preview-color-space">Preview color space</label>
          <select id="preview-color-space" value="srgb" disabled className="rounded-lg border border-white/15 bg-neutral-900 px-2 py-1.5 text-xs text-white">
            <option value="srgb">sRGB</option><option value="p3">Display P3</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row">
        <ThemeSample mode="light" />
        <ThemeSample mode="dark" />
      </div>
    </section>
  )
}
