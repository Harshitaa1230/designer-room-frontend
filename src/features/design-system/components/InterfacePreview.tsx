import { useState, type CSSProperties } from 'react'
import {
  contrastCheck,
  deltaEOkLab,
  readableTextColor,
  semanticDeficiencyDeltaE,
  type GeneratedPalette,
} from '@dr/color-engine'
import type { PreviewMode } from '@/features/design-system/state/usePaletteStore'

type VisionMode = 'normal' | 'protan' | 'deutan' | 'tritan'
type ThemeMode = PreviewMode | 'both'

const VISION_FILTERS: Record<Exclude<VisionMode, 'normal'>, string> = {
  protan: '0.152286 1.052583 -0.204868 0 0 0.114503 0.786281 0.099216 0 0 -0.003882 -0.048116 1.051998 0 0 0 0 0 1 0',
  deutan: '0.367322 0.860646 -0.227968 0 0 0.280085 0.672501 0.047413 0 0 -0.011820 0.042940 0.968881 0 0 0 0 0 1 0',
  tritan: '1.255528 -0.076749 -0.178779 0 -0.078411 0.930809 0.147602 0 0.004733 0.691367 0.303900 0 0 0 0 0 0 0 1 0',
}

const SURFACE = 'rounded-xl border p-3'
const CHART_COLORS = [
  ['Primary', (palette: GeneratedPalette) => palette.primary[500]],
  ['Secondary', (palette: GeneratedPalette) => palette.secondary[500]],
  ['Accent', (palette: GeneratedPalette) => palette.accent[500]],
  ['Success', (palette: GeneratedPalette) => palette.semantic.success],
  ['Warning', (palette: GeneratedPalette) => palette.semantic.warning],
  ['Error', (palette: GeneratedPalette) => palette.semantic.error],
  ['Info', (palette: GeneratedPalette) => palette.semantic.info],
] as const

function simulateColor(hex: string, vision: VisionMode): string {
  if (vision === 'normal') return hex
  const color = hex.replace('#', '')
  const rgb = [0, 2, 4].map((offset) => Number.parseInt(color.slice(offset, offset + 2), 16) / 255)
  const matrix = VISION_FILTERS[vision].split(/\s+/).map(Number)
  const simulated = [0, 1, 2].map((row) => {
    const index = row * 5
    const value = matrix[index] * rgb[0] + matrix[index + 1] * rgb[1] + matrix[index + 2] * rgb[2] + matrix[index + 4]
    return Math.round(Math.min(1, Math.max(0, value)) * 255).toString(16).padStart(2, '0')
  })
  return `#${simulated.join('')}`
}

function ThemeSample({ palette, mode }: { palette: GeneratedPalette; mode: PreviewMode }) {
  const dark = mode === 'dark'
  const background = dark ? palette.neutral[950] : palette.neutral[50]
  const surface = dark ? palette.neutral[900] : palette.neutral[100]
  const inset = dark ? palette.neutral[800] : palette.neutral[200]
  const text = readableTextColor(background, palette.neutral[50], palette.neutral[950])
  const secondaryText = dark ? palette.neutral[300] : palette.neutral[700]
  const border = dark ? palette.neutral[700] : palette.neutral[300]
  const primary = palette.primary[600]
  const buttonText = readableTextColor(primary, 'var(--neutral-white)', 'var(--neutral-black)')
  const semanticTokens = [
    ['text.primary', text], ['text.secondary', secondaryText],
    ['surface.canvas', background], ['surface.raised', surface], ['surface.inset', inset],
    ['border.default', border], ['focus.ring', palette.primary[500]], ['action.primary', primary],
    ['status.success', palette.semantic.success], ['status.warning', palette.semantic.warning],
    ['status.error', palette.semantic.error], ['status.info', palette.semantic.info],
  ] as const
  const pairs = [
    { label: 'Text / canvas', foreground: text, background },
    { label: 'Secondary / surface', foreground: secondaryText, background: surface },
    { label: 'Button label / primary', foreground: buttonText, background: primary },
    { label: 'Focus ring / surface', foreground: palette.primary[500], background: surface },
    ...([
      ['Success', palette.semantic.success], ['Warning', palette.semantic.warning],
      ['Error', palette.semantic.error], ['Info', palette.semantic.info],
    ] as const).map(([label, color]) => ({
      label: `${label} label / status`,
      foreground: readableTextColor(color, 'var(--neutral-white)', 'var(--neutral-black)'),
      background: color,
    })),
  ]
  const pass = (foreground: string, bg: string) => contrastCheck('Preview pair', foreground, bg)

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
          <button type="button" className="shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-[filter,box-shadow] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2" style={{ background: primary, color: buttonText, outlineColor: primary, '--tw-ring-color': palette.primary[500], '--tw-ring-offset-color': surface } as CSSProperties}>
            Save changes
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1 rounded-lg border px-2.5 py-2 text-[11px]" style={{ background: inset, borderColor: primary, color: secondaryText, boxShadow: `0 0 0 2px ${primary}55` }}>
            Focused input · email@example.com
          </div>
          <span className="rounded-full px-2 py-1 text-[10px] font-medium" style={{ background: palette.semantic.success, color: readableTextColor(palette.semantic.success, 'var(--neutral-white)', 'var(--neutral-black)') }}>Success</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled className="rounded-lg border px-2.5 py-1.5 text-[10px] font-medium opacity-50" style={{ background: surface, borderColor: border, color: secondaryText }}>Disabled</button>
          <button type="button" disabled className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-medium opacity-80" style={{ background: primary, color: buttonText }}>
            <span className="size-2 animate-spin rounded-full border border-current border-r-transparent" aria-hidden="true" />Saving
          </button>
          <span className="rounded-full px-2 py-1 text-[10px] font-medium" style={{ background: palette.semantic.warning, color: readableTextColor(palette.semantic.warning, 'var(--neutral-white)', 'var(--neutral-black)') }}>Warning</span>
        </div>

        <div className="rounded-lg border px-2.5 py-2" style={{ background: surface, borderColor: palette.semantic.error }}>
          <p className="text-[10px] font-medium" style={{ color: text }}>Email address</p>
          <p className="mt-1 text-[10px]" style={{ color: palette.semantic.error }}>Enter a valid email address.</p>
        </div>

        <div role="img" aria-label="Sample data chart using six palette colors" className="flex h-14 items-end gap-1.5 rounded-lg border p-2" style={{ background: surface, borderColor: border }}>
          {[palette.primary[500], palette.secondary[500], palette.accent[500], palette.semantic.success, palette.semantic.warning, palette.semantic.info].map((color, index) => (
            <div key={`${color}-${index}`} className="min-w-0 flex-1 rounded-t-sm" style={{ height: `${30 + ((index * 23) % 55)}%`, background: color }} title={`Series ${index + 1}: ${color.toUpperCase()}`} />
          ))}
        </div>
      </div>

      <div className="mt-3 space-y-1.5" aria-label="Contrast checks for rendered component pairs">
        {pairs.map((pair) => {
          const result = pass(pair.foreground, pair.background)
          const suggestion = readableTextColor(pair.background, palette.neutral[50], palette.neutral[950])
          return (
            <p key={pair.label} className="flex flex-wrap items-center justify-between gap-x-2 text-[10px]" style={{ color: secondaryText }}>
              <span>{pair.label}</span>
              <span className={result.passesAA ? 'text-emerald-500' : 'text-amber-500'}>
                {result.ratio.toFixed(1)}:1 {result.passesAA ? 'AA pass' : `· try ${suggestion.toUpperCase()}`}
              </span>
            </p>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 border-t pt-2.5" style={{ borderColor: border }} aria-label="Chart color tokens">
        {CHART_COLORS.map(([label, colorFor]) => {
          const color = colorFor(palette)
          return (
          <span key={label} className="inline-flex items-center gap-1 text-[10px]" style={{ color: secondaryText }}>
            <span className="size-2 rounded-sm" style={{ background: color }} aria-hidden="true" />{label}
          </span>
          )
        })}
      </div>

      <details className="mt-2 border-t pt-2" style={{ borderColor: border }}>
        <summary className="cursor-pointer text-[10px] font-medium" style={{ color: secondaryText }}>Semantic role mapping</summary>
        <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-3">
          {semanticTokens.map(([token, color]) => (
            <span key={token} className="flex min-w-0 items-center gap-1.5 text-[10px]" style={{ color: secondaryText }}>
              <span className="size-2 shrink-0 rounded-sm" style={{ background: color }} aria-hidden="true" />
              <span className="truncate">{token}</span><code className="ml-auto shrink-0 font-mono">{color.toUpperCase()}</code>
            </span>
          ))}
        </div>
      </details>
    </section>
  )
}

export function InterfacePreview({ palette }: { palette: GeneratedPalette }) {
  const [theme, setTheme] = useState<ThemeMode>('both')
  const [vision, setVision] = useState<VisionMode>('normal')
  const separation = semanticDeficiencyDeltaE(palette.semantic.success, palette.semantic.error)
  const currentSeparation = vision === 'protan'
    ? separation.protan
    : vision === 'deutan'
      ? separation.deuter
      : vision === 'tritan'
        ? deltaEOkLab(simulateColor(palette.semantic.success, vision), simulateColor(palette.semantic.error, vision))
        : null
  const simulatedChartColors = CHART_COLORS.map(([, colorFor]) => simulateColor(colorFor(palette), vision))
  const chartSeparation = simulatedChartColors.reduce((minimum, color, index) => {
    const nearest = simulatedChartColors.slice(index + 1).reduce((distance, next) => Math.min(distance, deltaEOkLab(color, next)), Infinity)
    return Math.min(minimum, nearest)
  }, Infinity)
  const separationWarning = (currentSeparation !== null && currentSeparation < 0.09) || (vision !== 'normal' && chartSeparation < 0.09)

  return (
    <section className="mt-4 rounded-2xl border border-white/10 bg-black/15 p-3 sm:p-4" aria-labelledby="interface-preview-title">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="interface-preview-title" className="text-sm font-semibold">Interface preview</h2>
          <p className="mt-0.5 text-[11px] text-white/60">Real component pairs, contrast, and chart colors.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <label className="sr-only" htmlFor="interface-theme">Theme previews</label>
          <select id="interface-theme" value={theme} onChange={(event) => setTheme(event.target.value as ThemeMode)} className="rounded-lg border border-white/15 bg-neutral-900 px-2 py-1.5 text-xs text-white">
            <option value="both">Light + dark</option><option value="light">Light</option><option value="dark">Dark</option>
          </select>
          <label className="sr-only" htmlFor="vision-simulation">Color vision simulation</label>
          <select id="vision-simulation" value={vision} onChange={(event) => setVision(event.target.value as VisionMode)} className="rounded-lg border border-white/15 bg-neutral-900 px-2 py-1.5 text-xs text-white">
            <option value="normal">Normal vision</option><option value="protan">Protanopia</option><option value="deutan">Deuteranopia</option><option value="tritan">Tritanopia</option>
          </select>
        </div>
      </div>

      <svg className="absolute size-0" aria-hidden="true" focusable="false">
        <defs>
          {Object.entries(VISION_FILTERS).map(([name, matrix]) => (
            <filter key={name} id={`craftroom-${name}`} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={matrix} /></filter>
          ))}
        </defs>
      </svg>
      <div className="flex flex-col gap-3 lg:flex-row" style={vision === 'normal' ? undefined : { filter: `url(#craftroom-${vision})` }}>
        {(theme === 'both' ? ['light', 'dark'] : [theme]).map((mode) => (
          <ThemeSample key={mode} palette={palette} mode={mode as PreviewMode} />
        ))}
      </div>
      {vision !== 'normal' && currentSeparation !== null && (
        <p className={`mt-2 text-[11px] ${separationWarning ? 'text-amber-300' : 'text-white/60'}`} role={separationWarning ? 'status' : undefined}>
          {currentSeparation === null ? 'Select a color-vision simulation to inspect distinguishability.' : `Success/error separation: ΔE ${currentSeparation.toFixed(2)}. `}
          {`Closest chart colors: ΔE ${chartSeparation.toFixed(2)}. `}
          {separationWarning ? 'Some colors may be difficult to tell apart; pair color with labels, patterns, or icons.' : 'Color pairs remain distinguishable in this preview.'}
        </p>
      )}
    </section>
  )
}
