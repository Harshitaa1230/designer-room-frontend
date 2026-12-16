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
type DisplaySpace = 'srgb' | 'p3'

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

function ThemeSample({ palette, mode, space, semanticDiagnostics }: { palette: GeneratedPalette; mode: PreviewMode; space: DisplaySpace; semanticDiagnostics: ReturnType<typeof diagnoseSemanticDistinction> }) {
  const dark = mode === 'dark'
  const display = (token: string, fallback: string) => space === 'p3' ? palette.wideGamut?.[token] ?? fallback : fallback
  const background = display('--background', dark ? palette.neutral[950] : palette.neutral[50])
  const surface = display('--surface', dark ? palette.neutral[900] : palette.neutral[100])
  const inset = display(`--neutral-${dark ? 800 : 200}`, dark ? palette.neutral[800] : palette.neutral[200])
  const text = readableTextColor(background, palette.neutral[50], palette.neutral[950])
  const secondaryText = display(`--neutral-${dark ? 300 : 700}`, dark ? palette.neutral[300] : palette.neutral[700])
  const border = display(`--neutral-${dark ? 700 : 300}`, dark ? palette.neutral[700] : palette.neutral[300])
  const primary = display('--primary-600', palette.primary[600])
  const secondary = display('--secondary-600', palette.secondary[600])
  const buttonText = readableTextColor(primary, '#ffffff', '#111111')
  const secondaryButtonText = readableTextColor(secondary, '#ffffff', '#111111')
  const neutralPath = (color: string): string | null => {
    const shade = Object.entries(palette.neutral).find(([, value]) => value.toLowerCase() === color.toLowerCase())?.[0]
    return shade ? `roles.neutral.${shade}` : null
  }
  const literal = (color: string) => `Literal ${color.toUpperCase()}`
  const semanticColor = (name: keyof GeneratedPalette['semantic']) => display(`--semantic-${name}`, palette.semantic[name])
  const semanticLabel = (name: keyof GeneratedPalette['semantic']) => readableTextColor(semanticColor(name), '#ffffff', '#111111')
  const pairs = [
    { label: 'Primary text / canvas', foreground: text, foregroundToken: neutralPath(text), background, backgroundToken: 'tokens.background' },
    { label: 'Secondary text / canvas', foreground: secondaryText, foregroundToken: `roles.neutral.${dark ? 300 : 700}`, background, backgroundToken: 'tokens.background' },
    { label: 'Primary text / raised surface', foreground: text, foregroundToken: neutralPath(text), background: surface, backgroundToken: 'tokens.surface' },
    { label: 'Secondary text / inset input', foreground: secondaryText, foregroundToken: `roles.neutral.${dark ? 300 : 700}`, background: inset, backgroundToken: `roles.neutral.${dark ? 800 : 200}` },
    { label: 'Primary button label / primary button', foreground: buttonText, foregroundToken: null, foregroundLiteral: literal(buttonText), background: primary, backgroundToken: 'roles.primary.600' },
    { label: 'Secondary button label / secondary button', foreground: secondaryButtonText, foregroundToken: null, foregroundLiteral: literal(secondaryButtonText), background: secondary, backgroundToken: 'roles.secondary.600' },
    { label: 'Focus ring / raised surface', foreground: display('--primary-500', palette.primary[500]), foregroundToken: 'roles.primary.500', background: surface, backgroundToken: 'tokens.surface', requirement: 'non-text' as const },
    { label: 'Input border / inset input', foreground: primary, foregroundToken: 'roles.primary.600', background: inset, backgroundToken: `roles.neutral.${dark ? 800 : 200}`, requirement: 'non-text' as const },
    { label: 'Error message / raised surface', foreground: semanticColor('error'), foregroundToken: 'semantic.error', background: surface, backgroundToken: 'tokens.surface' },
    ...(['success', 'warning', 'error', 'info'] as const).flatMap((name) => [
      { label: `${name} label / status`, foreground: semanticLabel(name), foregroundToken: null, foregroundLiteral: literal(semanticLabel(name)), background: semanticColor(name), backgroundToken: `semantic.${name}` },
      { label: `${name} status / raised surface`, foreground: semanticColor(name), foregroundToken: `semantic.${name}`, background: surface, backgroundToken: 'tokens.surface', requirement: 'non-text' as const },
    ]),
    { label: 'Disabled button / inactive control', foreground: secondaryText, foregroundToken: `roles.neutral.${dark ? 300 : 700}`, background: surface, backgroundToken: 'tokens.surface', requirement: 'inactive-component' as const },
  ]
  const diagnostics = diagnoseContrastPairs(pairs.map((pair) => ({
    id: pair.label,
    theme: mode,
    foregroundToken: pair.foregroundToken,
    foregroundLiteral: 'foregroundLiteral' in pair ? pair.foregroundLiteral : undefined,
    foreground: pair.foreground,
    backgroundToken: pair.backgroundToken,
    backgroundLiteral: pair.backgroundToken === null ? literal(pair.background) : undefined,
    background: pair.background,
    requirement: pair.requirement ?? 'aa-normal-text',
  })))
  const flaggedSemanticPairs = semanticDiagnostics.filter(({ status }) => status === 'warning' || status === 'fail')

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
          <button type="button" className="shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-[filter,box-shadow] hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2" style={{ background: primary, color: buttonText, outlineColor: primary, '--tw-ring-color': display('--primary-500', palette.primary[500]), '--tw-ring-offset-color': surface } as CSSProperties}>
            Save changes
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-lg px-2.5 py-1.5 text-[11px] font-medium" style={{ background: secondary, color: secondaryButtonText }}>Cancel</button>
          {(['success', 'warning', 'error', 'info'] as const).map((name) => <span key={name} className="rounded-full px-2 py-1 text-[10px] font-medium" style={{ background: semanticColor(name), color: semanticLabel(name) }}>{name[0]!.toUpperCase() + name.slice(1)}</span>)}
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

        <div className="rounded-lg border px-2.5 py-2" style={{ background: surface, borderColor: palette.semantic.error }}>
          <p className="text-[10px] font-medium" style={{ color: text }}>Email address</p>
          <p className="mt-1 text-[10px]" style={{ color: semanticColor('error') }}>Enter a valid email address.</p>
        </div>

        <div role="img" aria-label="Sample data chart using six palette colors" className="flex h-14 items-end gap-1.5 rounded-lg border p-2" style={{ background: surface, borderColor: border }}>
          {[display('--primary-500', palette.primary[500]), display('--secondary-500', palette.secondary[500]), display('--accent-500', palette.accent[500]), semanticColor('success'), semanticColor('warning'), semanticColor('info')].map((color, index) => (
            <div key={`${color}-${index}`} className="min-w-0 flex-1 rounded-t-sm" style={{ height: `${30 + ((index * 23) % 55)}%`, background: color }} title={`Series ${index + 1}: ${color.toUpperCase()}`} />
          ))}
        </div>
      </div>

      <div className="mt-3 space-y-1.5" aria-label="Contrast checks for rendered component pairs">
        {space === 'p3' && <p className="text-[10px] text-amber-400" role="note">P3 color pairs are marked as estimates using an sRGB approximation. Their ratios do not establish P3 or WCAG conformance.</p>}
        {pairs.map((pair) => {
          const result = diagnostics.find((diagnostic) => diagnostic.id === pair.label)!
          const suggestion = readableTextColor(pair.background, palette.neutral[50], palette.neutral[950])
          const p3Pair = [result.foreground, result.background].some((color) => color?.trim().toLowerCase().startsWith('color(display-p3 '))
          const isEstimated = 'verificationState' in result
            ? result.verificationState === 'estimated'
            : p3Pair
          return (
            <p key={pair.label} className="flex flex-wrap items-center justify-between gap-x-2 text-[10px]" style={{ color: secondaryText }}>
              <span>{pair.label}</span>
              <span title={`${result.foregroundToken ?? result.foregroundLiteral} on ${result.backgroundToken ?? result.backgroundLiteral}`} className={isEstimated ? 'text-amber-500' : result.status === 'pass' ? 'text-emerald-500' : result.status === 'invalid' || result.status === 'fail' ? 'text-red-400' : 'text-amber-500'}>
                {result.value === null ? result.explanation : isEstimated ? `${result.value.toFixed(1)}:1 estimated · sRGB approximation (P3 input)${result.status === 'not-applicable' ? ' · inactive reference' : ''}` : `${result.value.toFixed(1)}:1 ${result.requirement} ${result.status === 'pass' ? 'pass' : result.status === 'not-applicable' ? 'not applicable (inactive)' : `fail · try ${suggestion.toUpperCase()}`}`}
              </span>
            </p>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 border-t pt-2.5" style={{ borderColor: border }} aria-label="Chart color tokens">
        {CHART_COLORS.map(([label, colorFor]) => {
          const chartToken = `--${label.toLowerCase()}-${label === 'Primary' || label === 'Secondary' || label === 'Accent' ? '500' : ''}`
          const token = label === 'Primary' || label === 'Secondary' || label === 'Accent' ? chartToken : `--semantic-${label.toLowerCase()}`
          const color = display(token, colorFor(palette))
          return (
          <span key={label} className="inline-flex items-center gap-1 text-[10px]" style={{ color: secondaryText }}>
            <span className="size-2 rounded-sm" style={{ background: color }} aria-hidden="true" />{label}
          </span>
          )
        })}
      </div>

      {flaggedSemanticPairs.length > 0 && <p className="mt-2 text-[10px] text-amber-300" role="status">{mode} semantic colors may be difficult to distinguish: {flaggedSemanticPairs.map(({ first, second, deltaE }) => `${first}/${second} ΔE ${deltaE?.toFixed(2)}`).join('; ')}. Pair color with labels, patterns, or icons.</p>}
    </section>
  )
}

export function InterfacePreview({ palettes }: { palettes: Record<PreviewMode, GeneratedPalette> }) {
  const [theme, setTheme] = useState<ThemeMode>('both')
  const [vision, setVision] = useState<VisionMode>('normal')
  const [space, setSpace] = useState<DisplaySpace>('srgb')
  const semanticDiagnostics: Record<PreviewMode, ReturnType<typeof diagnoseSemanticDistinction>> = {
    light: diagnoseSemanticDistinction(palettes.light.semantic, 'light'),
    dark: diagnoseSemanticDistinction(palettes.dark.semantic, 'dark'),
  }
  const p3Available = Boolean(palettes.light.wideGamut && palettes.dark.wideGamut)
  const mode = vision === 'normal' ? null : VISION_TYPE[vision]
  const colorVisionDiagnostics = mode ? (['light', 'dark'] as const).flatMap((themeMode) => {
    const palette = palettes[themeMode]
    return diagnoseColorVisionPairs([
      { theme: themeMode, firstToken: 'semantic.success', firstColor: palette.semantic.success, secondToken: 'semantic.error', secondColor: palette.semantic.error },
      { theme: themeMode, firstToken: 'semantic.warning', firstColor: palette.semantic.warning, secondToken: 'semantic.success', secondColor: palette.semantic.success },
      { theme: themeMode, firstToken: 'semantic.warning', firstColor: palette.semantic.warning, secondToken: 'semantic.error', secondColor: palette.semantic.error },
      { theme: themeMode, firstToken: 'semantic.info', firstColor: palette.semantic.info, secondToken: 'semantic.success', secondColor: palette.semantic.success },
      { theme: themeMode, firstToken: 'semantic.info', firstColor: palette.semantic.info, secondToken: 'semantic.warning', secondColor: palette.semantic.warning },
      { theme: themeMode, firstToken: 'semantic.info', firstColor: palette.semantic.info, secondToken: 'semantic.error', secondColor: palette.semantic.error },
      { theme: themeMode, firstToken: 'roles.primary.600', firstColor: palette.primary[600], secondToken: 'roles.secondary.600', secondColor: palette.secondary[600] },
    ], mode)
  }) : []
  const previewPalettes = { light: simulatedPalette(palettes.light, vision), dark: simulatedPalette(palettes.dark, vision) }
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
          <select id="vision-simulation" value={vision} onChange={(event) => { const selected = event.target.value as VisionMode; setVision(selected); if (selected !== 'normal') setSpace('srgb') }} className="rounded-lg border border-white/15 bg-neutral-900 px-2 py-1.5 text-xs text-white">
            <option value="normal">Normal vision</option><option value="protan">Protanopia</option><option value="deutan">Deuteranopia</option><option value="tritan">Tritanopia</option>
          </select>
          <label className="sr-only" htmlFor="preview-color-space">Preview color space</label>
          <select id="preview-color-space" value={space} onChange={(event) => setSpace(event.target.value as DisplaySpace)} className="rounded-lg border border-white/15 bg-neutral-900 px-2 py-1.5 text-xs text-white">
            <option value="srgb">sRGB</option><option value="p3" disabled={!p3Available || vision !== 'normal'}>Display P3</option>
          </select>
        </div>
      </div>
      {(!p3Available || vision !== 'normal') && <p className="mb-2 text-[10px] text-white/50">{vision !== 'normal' ? 'Color-vision simulation uses sRGB output.' : 'Display P3 is unavailable for this legacy palette; sRGB remains selected.'}</p>}

      <div className="flex flex-col gap-3 lg:flex-row">
        {(theme === 'both' ? ['light', 'dark'] : [theme]).map((themeMode) => (
          <ThemeSample key={themeMode} palette={previewPalettes[themeMode as PreviewMode]} mode={themeMode as PreviewMode} space={space} semanticDiagnostics={semanticDiagnostics[themeMode as PreviewMode]} />
        ))}
      </div>
      {mode && (
        <div className="mt-2 space-y-1 text-[11px]" aria-label="Color vision simulation diagnostics">
          <p className="text-white/60">{vision} simulation preview using an established model; this is indicative, not a compliance guarantee.</p>
          {flaggedVisionPairs.length > 0 ? (
          <p className="text-amber-300" role="status">Potentially similar after simulation: {flaggedVisionPairs.map(({ theme: pairTheme, firstToken, secondToken, deltaE }) => `${pairTheme} ${firstToken} / ${secondToken} (ΔE ${deltaE?.toFixed(2) ?? 'n/a'})`).join('; ')}. Use labels, patterns, or icons as additional cues.</p>
          ) : <p className="text-white/60">Selected semantic and interactive pairs remain distinguishable in this preview.</p>}
        </div>
      )}
    </section>
  )
}
