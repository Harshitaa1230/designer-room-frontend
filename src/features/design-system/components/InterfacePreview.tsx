import { useState, type CSSProperties } from 'react'
import {
  diagnoseColorVisionPairs,
  diagnoseContrastPairs,
  diagnoseSemanticDistinction,
  readableTextColor,
  simulateColorVision,
  type GeneratedPalette,
} from '@dr/color-engine'
import type { PreviewMode } from '@/features/design-system/state/usePaletteStore'

type VisionMode = 'normal' | 'protan' | 'deutan' | 'tritan'
type ThemeMode = PreviewMode | 'both'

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

const VISION_TYPE = { protan: 'protanopia', deutan: 'deuteranopia', tritan: 'tritanopia' } as const

function simulatedPalette(palette: GeneratedPalette, vision: VisionMode): GeneratedPalette {
  if (vision === 'normal') return palette
  const convert = (color: string) => simulateColorVision(color, VISION_TYPE[vision])
  const scale = (colors: GeneratedPalette['primary']): GeneratedPalette['primary'] =>
    Object.fromEntries(Object.entries(colors).map(([shade, color]) => [shade, convert(color)])) as GeneratedPalette['primary']
  const textOn = Object.fromEntries(Object.entries(palette.textOn).map(([role, colors]) => [role, scale(colors)])) as GeneratedPalette['textOn']
  return {
    ...palette,
    primary: scale(palette.primary),
    secondary: scale(palette.secondary),
    accent: scale(palette.accent),
    neutral: scale(palette.neutral),
    semantic: Object.fromEntries(Object.entries(palette.semantic).map(([name, color]) => [name, convert(color)])) as GeneratedPalette['semantic'],
    textOn,
    meta: { ...palette.meta, background: convert(palette.meta.background), surface: convert(palette.meta.surface) },
    wideGamut: undefined,
  }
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
  const buttonText = readableTextColor(primary, '#ffffff', '#111111')
  const neutralPath = (color: string) => {
    const shade = Object.entries(palette.neutral).find(([, value]) => value.toLowerCase() === color.toLowerCase())?.[0]
    return shade ? `roles.neutral.${shade}` : `literal.${color}`
  }
  const labelSource = (color: string) => color === '#ffffff' ? 'literal.white' : 'literal.ink'
  const semanticTokens = [
    ['text.primary', text], ['text.secondary', secondaryText],
    ['surface.canvas', background], ['surface.raised', surface], ['surface.inset', inset],
    ['border.default', border], ['focus.ring', palette.primary[500]], ['action.primary', primary],
    ['status.success', palette.semantic.success], ['status.warning', palette.semantic.warning],
    ['status.error', palette.semantic.error], ['status.info', palette.semantic.info],
  ] as const
  const pairs = [
    { label: 'Text / canvas', foreground: text, foregroundToken: neutralPath(text), background, backgroundToken: neutralPath(background) },
    { label: 'Text / surface', foreground: text, foregroundToken: neutralPath(text), background: surface, backgroundToken: neutralPath(surface) },
    { label: 'Secondary / surface', foreground: secondaryText, foregroundToken: neutralPath(secondaryText), background: surface, backgroundToken: neutralPath(surface) },
    { label: 'Input text / inset', foreground: secondaryText, foregroundToken: neutralPath(secondaryText), background: inset, backgroundToken: neutralPath(inset) },
    { label: 'Button label / primary', foreground: buttonText, foregroundToken: labelSource(buttonText), background: primary, backgroundToken: 'roles.primary.600', requirement: 'aa-normal-text' as const },
    { label: 'Focus ring / surface', foreground: palette.primary[500], foregroundToken: 'roles.primary.500', background: surface, backgroundToken: neutralPath(surface), requirement: 'non-text' as const },
    { label: 'Input border / inset', foreground: primary, foregroundToken: 'roles.primary.600', background: inset, backgroundToken: neutralPath(inset), requirement: 'non-text' as const },
    { label: 'Error message / surface', foreground: palette.semantic.error, foregroundToken: 'semantic.error', background: surface, backgroundToken: neutralPath(surface), requirement: 'aa-normal-text' as const },
    ...([
      ['Success', palette.semantic.success], ['Warning', palette.semantic.warning],
      ['Error', palette.semantic.error], ['Info', palette.semantic.info],
    ] as const).map(([label, color]) => ({
      label: `${label} label / status`,
      foreground: readableTextColor(color, '#ffffff', '#111111'),
      foregroundToken: labelSource(readableTextColor(color, '#ffffff', '#111111')),
      background: color,
      backgroundToken: `semantic.${label.toLowerCase()}`,
      requirement: 'aa-normal-text' as const,
    })),
  ]
  const diagnostics = diagnoseContrastPairs(pairs.map((pair) => ({
    id: pair.label,
    theme: mode,
    foregroundToken: pair.foregroundToken,
    foreground: pair.foreground,
    backgroundToken: pair.backgroundToken,
    background: pair.background,
    requirement: pair.requirement ?? 'aa-normal-text',
  })))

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
          <span className="rounded-full px-2 py-1 text-[10px] font-medium" style={{ background: palette.semantic.success, color: readableTextColor(palette.semantic.success, '#ffffff', '#111111') }}>Success</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled className="rounded-lg border px-2.5 py-1.5 text-[10px] font-medium opacity-50" style={{ background: surface, borderColor: border, color: secondaryText }}>Disabled</button>
          <button type="button" disabled className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-medium opacity-80" style={{ background: primary, color: buttonText }}>
            <span className="size-2 animate-spin rounded-full border border-current border-r-transparent" aria-hidden="true" />Saving
          </button>
          <span className="rounded-full px-2 py-1 text-[10px] font-medium" style={{ background: palette.semantic.warning, color: readableTextColor(palette.semantic.warning, '#ffffff', '#111111') }}>Warning</span>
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
          const result = diagnostics.find((diagnostic) => diagnostic.id === pair.label)!
          const suggestion = readableTextColor(pair.background, palette.neutral[50], palette.neutral[950])
          return (
            <p key={pair.label} className="flex flex-wrap items-center justify-between gap-x-2 text-[10px]" style={{ color: secondaryText }}>
              <span>{pair.label}</span>
              <span title={`${result.foregroundToken} on ${result.backgroundToken}`} className={result.status === 'pass' ? 'text-emerald-500' : result.status === 'invalid' ? 'text-red-400' : 'text-amber-500'}>
                {result.value === null ? result.explanation : `${result.value.toFixed(1)}:1 ${result.requirement} ${result.status === 'pass' ? 'pass' : `· try ${suggestion.toUpperCase()}`}`}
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
  const semanticDiagnostics = diagnoseSemanticDistinction(palette.semantic)
  const mode = vision === 'normal' ? null : VISION_TYPE[vision]
  const colorVisionDiagnostics = mode ? diagnoseColorVisionPairs([
    { firstToken: 'semantic.success', firstColor: palette.semantic.success, secondToken: 'semantic.error', secondColor: palette.semantic.error },
    { firstToken: 'semantic.warning', firstColor: palette.semantic.warning, secondToken: 'semantic.success', secondColor: palette.semantic.success },
    { firstToken: 'semantic.warning', firstColor: palette.semantic.warning, secondToken: 'semantic.error', secondColor: palette.semantic.error },
    { firstToken: 'semantic.info', firstColor: palette.semantic.info, secondToken: 'semantic.success', secondColor: palette.semantic.success },
    { firstToken: 'semantic.info', firstColor: palette.semantic.info, secondToken: 'semantic.warning', secondColor: palette.semantic.warning },
    { firstToken: 'semantic.info', firstColor: palette.semantic.info, secondToken: 'semantic.error', secondColor: palette.semantic.error },
    { firstToken: 'roles.primary.600', firstColor: palette.primary[600], secondToken: 'roles.secondary.600', secondColor: palette.secondary[600] },
  ], mode) : []
  const previewPalette = simulatedPalette(palette, vision)
  const flaggedSemanticPairs = semanticDiagnostics.filter(({ status }) => status === 'warning' || status === 'fail')
  const flaggedVisionPairs = colorVisionDiagnostics.filter(({ status }) => status === 'warning' || status === 'fail')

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

      <div className="flex flex-col gap-3 lg:flex-row">
        {(theme === 'both' ? ['light', 'dark'] : [theme]).map((themeMode) => (
          <ThemeSample key={themeMode} palette={previewPalette} mode={themeMode as PreviewMode} />
        ))}
      </div>
      {flaggedSemanticPairs.length > 0 && (
        <p className="mt-2 text-[11px] text-amber-300" role="status">
          Semantic colors may be difficult to distinguish ({flaggedSemanticPairs.map(({ first, second, deltaE }) => `${first}/${second}: ΔE ${deltaE?.toFixed(2)}`).join('; ')}). Pair color with labels, patterns, or icons.
        </p>
      )}
      {mode && (
        <div className="mt-2 space-y-1 text-[11px]" aria-label="Color vision simulation diagnostics">
          <p className="text-white/60">{vision} simulation preview using an established model; this is indicative, not a compliance guarantee.</p>
          {flaggedVisionPairs.length > 0 ? (
          <p className="text-amber-300" role="status">Potentially similar after simulation: {flaggedVisionPairs.map(({ firstToken, secondToken, deltaE }) => `${firstToken} / ${secondToken} (ΔE ${deltaE?.toFixed(2) ?? 'n/a'})`).join('; ')}. Use labels, patterns, or icons as additional cues.</p>
          ) : <p className="text-white/60">Selected semantic and interactive pairs remain distinguishable in this preview.</p>}
        </div>
      )}
    </section>
  )
}
