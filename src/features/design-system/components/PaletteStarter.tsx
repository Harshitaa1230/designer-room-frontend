import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check, ImagePlus, Sparkles, X } from 'lucide-react'
import {
  generatePalette,
  hexFromOklch,
  oklchInfo,
  normalizeHue,
  type HarmonyMode,
  type PaletteConfig,
} from '@dr/color-engine'
import { createDefaultConfig, usePaletteStore } from '@/features/design-system/state/usePaletteStore'
import { listPresets, type DesignSystemPreset } from '@/features/design-system/api/designSystems'
import { Spinner } from '@/components/LoadingState'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'
import { IntelligentGenerationPanel } from '@/features/design-system/components/IntelligentGenerationPanel'

type StarterTab = 'options' | 'presets' | 'brief' | 'variations' | 'image'
type Mood = 'calm' | 'confident' | 'vibrant' | 'warm'
type UseCase = 'dashboard' | 'ecommerce' | 'mobile app'
type Industry = 'software' | 'commerce' | 'finance' | 'wellness' | 'media'

const TABS: { id: StarterTab; label: string }[] = [
  { id: 'options', label: 'Generate options' },
  { id: 'presets', label: 'Use cases' }, { id: 'brief', label: 'Brief' },
  { id: 'variations', label: 'Variations' }, { id: 'image', label: 'Image or logo' },
]

const MOOD_HUES: Record<Mood, number> = { calm: 205, confident: 232, vibrant: 320, warm: 34 }
const INDUSTRY_SHIFT: Record<Industry, number> = { software: 0, commerce: 12, finance: -8, wellness: -25, media: 28 }
const CASE_HARMONY: Record<UseCase, HarmonyMode> = {
  dashboard: 'analogous', ecommerce: 'complementary', 'mobile app': 'triadic',
}
const USE_CASES: UseCase[] = ['dashboard', 'ecommerce', 'mobile app']
const INDUSTRIES: Industry[] = ['software', 'commerce', 'finance', 'wellness', 'media']

interface PaletteStarterProps {
  open: boolean
  inline?: boolean
  mode?: 'light' | 'dark'
  currentConfig: PaletteConfig
  onApply: (config: PaletteConfig) => void
  onClose: () => void
}

function makeStarterConfig(
  mood: Mood,
  useCase: UseCase,
  industry: Industry,
): PaletteConfig {
  const config = createDefaultConfig()
  const baseHue = normalizeHue(MOOD_HUES[mood] + INDUSTRY_SHIFT[industry])
  const primary = oklchInfo(config.baseColors.primary)
  return {
    ...config,
    baseColors: { primary: hexFromOklch(primary.l, primary.c, baseHue), secondary: null, accent: null },
    harmonyMode: CASE_HARMONY[useCase],
    neutralTint: mood === 'warm' ? 'warm' : mood === 'calm' ? 'cool' : 'neutral',
    extensions: {
      ...(config.extensions ?? {}),
      onboardingBrief: { mood, useCase, industry },
    },
  }
}

function builtInPresets(): DesignSystemPreset[] {
  const entries: Array<{ name: string; tag: string; color: string; harmonyMode: HarmonyMode; neutralTint: PaletteConfig['neutralTint'] }> = [
    { name: 'Focused Dashboard', tag: 'dashboard', color: '#56767D', harmonyMode: 'analogous', neutralTint: 'cool' },
    { name: 'Warm Commerce', tag: 'ecommerce', color: '#C94300', harmonyMode: 'complementary', neutralTint: 'warm' },
    { name: 'Mobile Essentials', tag: 'mobile app', color: '#6D6459', harmonyMode: 'triadic', neutralTint: 'neutral' },
  ]
  return entries.map((entry, index) => ({
    id: `starter-${index}`,
    name: entry.name,
    tags: [entry.tag],
    config: { ...createDefaultConfig(), baseColors: { primary: entry.color, secondary: null, accent: null }, harmonyMode: entry.harmonyMode, neutralTint: entry.neutralTint },
  }))
}

function useCaseTag(preset: DesignSystemPreset): string {
  const tag = preset.tags.find((value) => USE_CASES.includes(value.toLowerCase() as UseCase))
  return tag ?? 'general'
}

function sampleColors(config: PaletteConfig): string[] {
  const palette = generatePalette(config)
  return [palette.primary[500], palette.secondary[500], palette.accent[500], palette.neutral[500], ...Object.values(palette.semantic)]
}

function ColorStrip({ colors }: { colors: string[] }) {
  return <div className="flex h-7 overflow-hidden rounded-md border border-white/10" aria-label="Palette color sample">
    {colors.map((color, index) => <span key={`${color}-${index}`} className="min-w-0 flex-1" style={{ backgroundColor: color }} />)}
  </div>
}

function extractImageColors(file: File): Promise<string[]> {
  if (file.size > 10_000_000) return Promise.reject(new Error('Choose an image smaller than 10 MB.'))
  if (!file.type.startsWith('image/')) return Promise.reject(new Error('Choose a PNG, JPEG, WebP, or SVG image.'))

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = 64
        canvas.height = 64
        const context = canvas.getContext('2d', { willReadFrequently: true })
        if (!context) throw new Error('Image color extraction is not available in this browser.')
        context.drawImage(image, 0, 0, 64, 64)
        const { data } = context.getImageData(0, 0, 64, 64)
        const bins = new Map<string, { count: number; red: number; green: number; blue: number }>()
        for (let index = 0; index < data.length; index += 4) {
          const alpha = data[index + 3]
          if (alpha < 180) continue
          const red = data[index]
          const green = data[index + 1]
          const blue = data[index + 2]
          const key = `${red >> 4}-${green >> 4}-${blue >> 4}`
          const bin = bins.get(key) ?? { count: 0, red: 0, green: 0, blue: 0 }
          bin.count += 1
          bin.red += red
          bin.green += green
          bin.blue += blue
          bins.set(key, bin)
        }

        const ranked = [...bins.values()]
          .filter((bin) => bin.count > 2)
          .map((bin) => ({
            ...bin,
            color: `#${[bin.red, bin.green, bin.blue].map((value) => Math.round(value / bin.count).toString(16).padStart(2, '0')).join('')}`,
          }))
          .sort((left, right) => right.count - left.count)
        const selected: typeof ranked = []
        for (const candidate of ranked) {
          const candidateRgb = [candidate.red, candidate.green, candidate.blue].map((value) => value / candidate.count)
          const separated = selected.every((item) => {
            const rgb = [item.red, item.green, item.blue].map((value) => value / item.count)
            return Math.sqrt(candidateRgb.reduce((sum, value, channel) => sum + (value - rgb[channel]) ** 2, 0)) > 48
          })
          if (separated) selected.push(candidate)
          if (selected.length === 5) break
        }
        if (!selected.length) throw new Error('No visible colors were found in that image.')
        resolve(selected.map((item) => item.color))
      } catch (error) {
        reject(error instanceof Error ? error : new Error('Could not read colors from this image.'))
      } finally {
        URL.revokeObjectURL(url)
      }
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not open this image. Try PNG, JPEG, WebP, or SVG.'))
    }
    image.src = url
  })
}

function makeVariations(config: PaletteConfig) {
  const source = oklchInfo(config.baseColors.primary)
  const options = [
    { name: 'Original', explanation: 'Your current palette, unchanged.', lightness: 0, chroma: 1, hue: 0 },
    { name: 'Warmer', explanation: 'Moves the primary hue toward warmer tones.', lightness: 0, chroma: 1, hue: 18 },
    { name: 'Cooler', explanation: 'Moves the primary hue toward cooler tones.', lightness: 0, chroma: 1, hue: -18 },
    { name: 'More vivid', explanation: 'Increases primary color intensity.', lightness: 0, chroma: 1.2, hue: 0 },
    { name: 'Softer', explanation: 'Reduces primary color intensity.', lightness: 0.04, chroma: 0.78, hue: 0 },
  ]
  return options.map((option) => ({
    ...option,
    config: option.name === 'Original' ? config : {
      ...config,
      baseColors: {
        ...config.baseColors,
        primary: hexFromOklch(source.l + option.lightness, source.c * option.chroma, normalizeHue(source.h + option.hue)),
      },
    },
  }))
}

export function PaletteStarter({ open, inline = false, mode = 'light', currentConfig, onApply, onClose }: PaletteStarterProps) {
  const [tab, setTab] = useState<StarterTab>('options')
  const [mood, setMood] = useState<Mood>('calm')
  const [useCase, setUseCase] = useState<UseCase>('dashboard')
  const [industry, setIndustry] = useState<Industry>('software')
  const [imageColors, setImageColors] = useState<string[]>([])
  const [selectedImageColor, setSelectedImageColor] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const dialogRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const presetsQuery = useQuery({ queryKey: ['design-system-presets'], queryFn: listPresets, enabled: open || inline, retry: false })
  const generationHistory = usePaletteStore((state) => state.generationHistory)

  const presets = presetsQuery.data?.length ? presetsQuery.data : builtInPresets()
  const briefConfig = useMemo(() => makeStarterConfig(mood, useCase, industry), [mood, useCase, industry])
  const variations = useMemo(() => makeVariations(currentConfig), [currentConfig])

  useEffect(() => {
    if (!open || inline) return
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previousFocusRef.current?.focus()
    }
  }, [open, inline, onClose])

  if (!open && !inline) return null

  const applyConfig = (config: PaletteConfig) => {
    onApply(config)
    if (!inline) onClose()
  }

  const applyImageColor = () => {
    if (!selectedImageColor) return
    const overrides = { ...currentConfig.overrides }
    delete overrides['primary.base']
    applyConfig({ ...currentConfig, baseColors: { ...currentConfig.baseColors, primary: selectedImageColor }, overrides })
  }

  return (
    <div className={inline ? 'w-full' : 'fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm'} role={inline ? undefined : 'presentation'} onClick={inline ? undefined : onClose}>
      <section ref={dialogRef} role={inline ? 'region' : 'dialog'} aria-modal={inline ? undefined : true} aria-labelledby="palette-starter-title" onClick={inline ? undefined : (event) => event.stopPropagation()} onKeyDown={inline ? undefined : (event) => {
        if (event.key !== 'Tab') return
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [href], [tabindex]:not([tabindex="-1"])')
        if (!focusable?.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }} className={inline
        ? 'w-full rounded-xl border border-white/10 bg-black/10 p-3 text-[var(--heading-primary)] sm:p-4'
        : 'flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[var(--neutral-black)] text-[var(--heading-primary)] shadow-2xl'}>
        <header className={`flex items-center justify-between gap-3 ${inline ? 'mb-3' : 'border-b border-white/10 px-5 py-4'}`}>
          <div><h2 id="palette-starter-title" className="text-sm font-semibold">{inline ? 'Automatic palette studio' : 'Start a palette'}</h2><p className="mt-1 text-xs text-white/60">Choose a generation approach, compare options, or start from a visual reference.</p></div>
          {!inline && <button ref={closeRef} type="button" onClick={onClose} aria-label="Close palette starter" className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"><X className="size-4" aria-hidden="true" /></button>}
        </header>

        {generationHistory.length > 0 && (
          <section className="mb-3 rounded-lg border border-white/10 bg-white/[0.02] p-2" aria-label="Recent generated palettes">
            <div className="mb-2 flex items-center justify-between"><h3 className="text-[10px] font-semibold text-white/75">Recent generations</h3><span className="text-[10px] text-white/40">Saved on this device</span></div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {generationHistory.map((entry, index) => (
                <div key={`${entry.baseColors.primary}-${entry.harmonyMode}-${index}`} className="w-28 shrink-0 rounded-md border border-white/10 bg-black/10 p-1.5">
                  <ColorStrip colors={sampleColors(entry)} />
                  <p className="mt-1 truncate text-[9px] text-white/55">{entry.baseColors.primary.toUpperCase()} · {entry.harmonyMode}</p>
                  <button type="button" onClick={() => usePaletteStore.getState().restoreGeneration(index)} className="mt-1 text-[10px] font-medium text-orange-200 hover:text-white">Restore</button>
                </div>
              ))}
            </div>
          </section>
        )}

        <nav className={`flex gap-1 overflow-x-auto ${inline ? 'rounded-lg border border-white/10 bg-black/10 p-1' : 'border-b border-white/10 px-4 py-2'}`} aria-label="Automatic palette tools">
          {TABS.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} aria-pressed={tab === item.id} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium ${tab === item.id ? 'bg-orange-500/15 text-orange-300' : 'text-white/65 hover:bg-white/5 hover:text-white'}`}>{item.label}</button>)}
        </nav>

        <div className={inline ? 'pt-3' : 'min-h-0 flex-1 overflow-y-auto p-5'}>
          {tab === 'options' && <IntelligentGenerationPanel config={currentConfig} mode={mode} onApply={applyConfig} />}
          {tab === 'presets' && (
            <div>
              <p className="mb-3 text-xs text-white/65">Choose a starting point for a product type. You can change every color afterward.</p>
              {presetsQuery.isPending ? <p className="flex items-center gap-2 py-6 text-sm text-white/60"><Spinner /> Loading presets…</p> : null}
              {presetsQuery.isError && <p className="mb-3 text-xs text-white/55">Showing built-in presets because the preset library is unavailable.</p>}
              <div className="grid gap-3 sm:grid-cols-2">
                {presets.map((preset) => (
                  <article key={preset.id} className="rounded-xl border border-white/10 bg-white/[0.025] p-3">
                    <div className="mb-2 flex items-center justify-between gap-2"><h3 className="text-sm font-medium">{preset.name}</h3><span className="rounded-full bg-white/5 px-2 py-1 text-[10px] text-white/60">{useCaseTag(preset)}</span></div>
                    <ColorStrip colors={sampleColors(preset.config)} />
                    <button type="button" onClick={() => applyConfig(preset.config)} className={`${SUBTLE_BUTTON_CLASS} mt-3 w-full justify-center`}><Check className="size-3.5" aria-hidden="true" />Apply preset</button>
                  </article>
                ))}
              </div>
            </div>
          )}

          {tab === 'brief' && (
            <div className="grid gap-5 md:grid-cols-[0.9fr_1.1fr]">
              <div className="space-y-3">
                <label className="block text-xs font-medium">Mood<select value={mood} onChange={(event) => setMood(event.target.value as Mood)} className="mt-1.5 w-full rounded-lg border border-white/15 bg-[var(--neutral-deep-black)] px-3 py-2.5 text-sm"><option value="calm">Calm</option><option value="confident">Confident</option><option value="vibrant">Vibrant</option><option value="warm">Warm</option></select></label>
                <label className="block text-xs font-medium">Use case<select value={useCase} onChange={(event) => setUseCase(event.target.value as UseCase)} className="mt-1.5 w-full rounded-lg border border-white/15 bg-[var(--neutral-deep-black)] px-3 py-2.5 text-sm">{USE_CASES.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
                <label className="block text-xs font-medium">Industry<select value={industry} onChange={(event) => setIndustry(event.target.value as Industry)} className="mt-1.5 w-full rounded-lg border border-white/15 bg-[var(--neutral-deep-black)] px-3 py-2.5 text-sm">{INDUSTRIES.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                <div className="mb-3 flex items-center gap-2 text-xs font-medium"><Sparkles className="size-3.5 text-orange-300" aria-hidden="true" />Suggested palette</div>
                <ColorStrip colors={sampleColors(briefConfig)} />
                <p className="mt-3 text-xs leading-relaxed text-white/65">A {mood} {useCase} palette for {industry}, using {briefConfig.harmonyMode} harmony. Adjust the palette and inspect contrast in the interface preview.</p>
                <button type="button" onClick={() => applyConfig(briefConfig)} className={`${SUBTLE_BUTTON_CLASS} mt-4 w-full justify-center`}><Check className="size-3.5" aria-hidden="true" />Apply suggestion</button>
              </div>
            </div>
          )}

          {tab === 'variations' && (
            <div>
              <p className="mb-3 text-xs text-white/65">Each option keeps your current palette available through Undo. Existing token overrides stay in place.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {variations.map((variation) => (
                  <article key={variation.name} className="rounded-xl border border-white/10 bg-white/[0.025] p-3">
                    <div className="mb-2 flex items-center justify-between gap-2"><h3 className="text-sm font-medium">{variation.name}</h3><span className="font-mono text-[10px] text-white/55">{variation.config.baseColors.primary.toUpperCase()}</span></div>
                    <ColorStrip colors={sampleColors(variation.config)} />
                    <p className="mt-2 text-[11px] leading-relaxed text-white/60">{variation.explanation}</p>
                    <button type="button" onClick={() => applyConfig(variation.config)} className={`${SUBTLE_BUTTON_CLASS} mt-3 w-full justify-center`}>Use variation</button>
                  </article>
                ))}
              </div>
            </div>
          )}

          {tab === 'image' && (
            <div className="mx-auto max-w-xl rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-5">
              <div className="flex items-center gap-2 text-sm font-medium"><ImagePlus className="size-4 text-orange-300" aria-hidden="true" />Extract colors from an image or logo</div>
              <p className="mt-2 text-xs leading-relaxed text-white/60">Choose a local image. We’ll sample its dominant colors in your browser; the file is not uploaded.</p>
              <label className="mt-4 inline-flex cursor-pointer items-center justify-center rounded-lg border border-white/15 px-3 py-2 text-xs font-medium hover:bg-white/5">
                Choose image<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" onChange={async (event) => {
                  const file = event.currentTarget.files?.[0]
                  event.currentTarget.value = ''
                  setImageError(null)
                  setImageColors([])
                  if (!file) return
                  try {
                    const colors = await extractImageColors(file)
                    setImageColors(colors)
                    setSelectedImageColor(colors[0])
                  } catch (error) {
                    setImageError(error instanceof Error ? error.message : 'Could not extract image colors.')
                  }
                }} />
              </label>
              {imageError && <p className="mt-3 text-xs text-rose-300" role="alert">{imageError}</p>}
              {imageColors.length > 0 && <div className="mt-4">
                <p className="mb-2 text-xs font-medium">Choose a primary color</p>
                <div className="flex flex-wrap gap-2">
                  {imageColors.map((color) => <button key={color} type="button" onClick={() => setSelectedImageColor(color)} aria-label={`Use ${color} as primary`} aria-pressed={selectedImageColor === color} className={`size-10 rounded-lg border-2 ${selectedImageColor === color ? 'border-orange-400 ring-2 ring-orange-400/25' : 'border-white/15'}`} style={{ backgroundColor: color }} title={color.toUpperCase()} />)}
                </div>
                <p className="mt-2 font-mono text-[11px] text-white/60">{selectedImageColor?.toUpperCase()}</p>
                <button type="button" onClick={applyImageColor} disabled={!selectedImageColor} className={`${SUBTLE_BUTTON_CLASS} mt-3 w-full justify-center`}><Check className="size-3.5" aria-hidden="true" />Use selected color</button>
              </div>}
            </div>
          )}
        </div>

        {!inline && <footer className="flex items-center justify-between border-t border-white/10 px-5 py-3">
          <span className="text-[11px] text-white/45">Your current palette stays editable.</span>
          <button type="button" onClick={onClose} className={SUBTLE_BUTTON_CLASS}>Done</button>
        </footer>}
      </section>
    </div>
  )
}
