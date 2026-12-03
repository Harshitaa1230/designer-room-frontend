import { useState } from 'react'
import { AlignHorizontalSpaceAround, LockKeyhole, Redo2, RotateCcw, Shuffle, Trash2, UnlockKeyhole, Undo2 } from 'lucide-react'
import { formatColorValue, parseColorValue, type ColorFormat, type GeneratedPalette } from '@dr/color-engine'
import type { Gradient, GradientBuildMode, GradientType, Stop } from '@/core/gradient'
import { buildStops } from '@/core/gradient'
import { ColorPicker } from '@/features/design-system/components/ColorPicker'
import { useGradientStore } from '@/features/gradient/state/useGradientStore'

const FIELD_CLASS = 'design-input w-full'
const LABEL_CLASS = 'block text-[11px] font-medium text-white/55'
const BUTTON_CLASS = 'inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white/75 transition hover:bg-white/[0.09] hover:text-white disabled:cursor-not-allowed disabled:opacity-35'
const PALETTE_MODE_OPTIONS: { value: GradientBuildMode; label: string; description: string }[] = [
  { value: 'ordered', label: 'Palette order', description: 'Primary, supporting, neutral, then semantic colors.' },
  { value: 'lightness', label: 'Light to dark', description: 'Sort colors from darkest to lightest.' },
  { value: 'hue', label: 'By hue', description: 'Arrange colors around the color wheel.' },
  { value: 'smooth', label: 'Smooth', description: 'Add perceptual OKLCH blends between palette colors.' },
  { value: 'harmonic', label: 'Harmonic', description: 'Choose three colors with strong perceptual separation.' },
  { value: 'shuffle', label: 'Shuffle', description: 'Reorder colors while keeping locked stops fixed.' },
]

export function TypeSwitcher({ type, onChange }: { type: GradientType; onChange: (type: 'linear' | 'radial') => void }) {
  const selected = type.endsWith('radial') ? 'radial' : 'linear'
  return (
    <fieldset className="grid gap-2">
      <legend className={LABEL_CLASS}>Gradient type</legend>
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/8 bg-black/20 p-1">
        {(['linear', 'radial'] as const).map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={selected === item}
            onClick={() => onChange(item)}
            className={`rounded-lg px-3 py-2 text-xs capitalize transition ${selected === item ? 'bg-white text-black shadow' : 'text-white/55 hover:text-white'}`}
          >
            {item}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function AngleControl({ angle, disabled, onChange }: { angle: number; disabled: boolean; onChange: (angle: number) => void }) {
  const step = (amount: number) => onChange((angle + amount + 360) % 360)
  return (
    <label className="grid gap-2">
      <span className={LABEL_CLASS}>Angle</span>
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={0}
          max={359}
          value={angle % 360}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
          aria-label="Gradient angle"
          className="min-w-0 flex-1 accent-white"
        />
        <button type="button" className={BUTTON_CLASS} disabled={disabled} onClick={() => step(-15)} aria-label="Rotate gradient counterclockwise">−</button>
        <input
          type="number"
          min={0}
          max={360}
          value={angle}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
          aria-label="Angle in degrees"
          className={`${FIELD_CLASS} w-[76px] text-center`}
        />
        <button type="button" className={BUTTON_CLASS} disabled={disabled} onClick={() => step(15)} aria-label="Rotate gradient clockwise">+</button>
      </div>
    </label>
  )
}

export function ColorSpaceSelect({ value, onChange }: { value: Gradient['colorSpace']; onChange: (space: Gradient['colorSpace']) => void }) {
  return (
    <label className="grid gap-2">
      <span className={LABEL_CLASS}>Color interpolation</span>
      <select className={FIELD_CLASS} value={value} onChange={(event) => onChange(event.target.value as Gradient['colorSpace'])}>
        <option value="oklch">OKLCH · perceptual</option>
        <option value="srgb">sRGB · standard</option>
      </select>
      <span className="text-[10px] leading-relaxed text-white/40">
        OKLCH blends through perceptual color; sRGB follows standard screen RGB values.
      </span>
    </label>
  )
}

export function PaletteModePicker({
  palette,
  paletteId,
  mode,
  onChange,
}: {
  palette: GeneratedPalette
  paletteId: string
  mode: GradientBuildMode
  onChange: (palette: GeneratedPalette, mode: GradientBuildMode, paletteId: string) => void
}) {
  const description = PALETTE_MODE_OPTIONS.find((item) => item.value === mode)?.description
  return (
    <label className="grid gap-2">
      <span className={LABEL_CLASS}>Build from palette</span>
      <select
        className={FIELD_CLASS}
        value={mode}
        onChange={(event) => onChange(palette, event.target.value as GradientBuildMode, paletteId)}
      >
        {PALETTE_MODE_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
      </select>
      <span className="text-[10px] leading-relaxed text-white/40">{description}</span>
    </label>
  )
}

export function GradientToolbar({ palette, paletteId }: { palette: GeneratedPalette; paletteId: string }) {
  const reverse = useGradientStore((state) => state.reverse)
  const distribute = useGradientStore((state) => state.distribute)
  const applyPaletteMode = useGradientStore((state) => state.applyPaletteMode)
  const undo = useGradientStore((state) => state.undo)
  const redo = useGradientStore((state) => state.redo)
  const canUndo = useGradientStore((state) => state.undoStack.length > 0)
  const canRedo = useGradientStore((state) => state.redoStack.length > 0)

  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label="Gradient tools">
      <button type="button" className={BUTTON_CLASS} onClick={reverse}><RotateCcw className="size-3.5" aria-hidden="true" />Reverse</button>
      <button type="button" className={BUTTON_CLASS} onClick={distribute}><AlignHorizontalSpaceAround className="size-3.5" aria-hidden="true" />Distribute</button>
      <button type="button" className={BUTTON_CLASS} onClick={() => applyPaletteMode(palette, 'shuffle', paletteId)}><Shuffle className="size-3.5" aria-hidden="true" />Shuffle</button>
      <span className="mx-1 h-5 w-px bg-white/10" aria-hidden="true" />
      <button type="button" className={BUTTON_CLASS} disabled={!canUndo} onClick={undo} aria-label="Undo"><Undo2 className="size-3.5" aria-hidden="true" /></button>
      <button type="button" className={BUTTON_CLASS} disabled={!canRedo} onClick={redo} aria-label="Redo"><Redo2 className="size-3.5" aria-hidden="true" /></button>
    </div>
  )
}

export function StopInspector({ stop, palette }: { stop: Stop; palette: GeneratedPalette }) {
  const updateStop = useGradientStore((state) => state.updateStop)
  const removeStop = useGradientStore((state) => state.removeStop)
  const toggleStopLock = useGradientStore((state) => state.toggleStopLock)
  const stopCount = useGradientStore((state) => state.gradient.stops.length)
  const [format, setFormat] = useState<ColorFormat>('hex')
  const [draft, setDraft] = useState<string | null>(null)
  const paletteStops = buildStops(palette, 'ordered')
  const value = draft ?? formatColorValue(stop.color, format)

  return (
    <section className="grid gap-4 border-t border-white/8 pt-4">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-xs font-medium text-white">Selected stop</h3>
          <p className="mt-1 truncate font-mono text-[10px] text-white/40">{stop.token ?? stop.id}</p>
        </div>
        <div className="flex gap-1">
          <button type="button" className={BUTTON_CLASS} onClick={() => toggleStopLock(stop.id)} aria-label={stop.locked ? 'Unlock stop' : 'Lock stop'} title={stop.locked ? 'Unlock stop' : 'Lock stop'}>
            {stop.locked ? <LockKeyhole className="size-3.5" aria-hidden="true" /> : <UnlockKeyhole className="size-3.5" aria-hidden="true" />}
          </button>
          <button type="button" className={BUTTON_CLASS} onClick={() => removeStop(stop.id)} disabled={stopCount <= 2 || stop.locked} aria-label="Delete stop">
            <Trash2 className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ColorPicker
          color={stop.color}
          readOnly={Boolean(stop.locked)}
          label="Gradient stop"
          onChange={(color) => updateStop(stop.id, { color })}
        />
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex gap-1" role="tablist" aria-label="Stop color format">
            {(['hex', 'oklch'] as const).map((item) => (
              <button key={item} type="button" role="tab" aria-selected={format === item} onClick={() => { setFormat(item); setDraft(null) }} className={`rounded px-1.5 py-1 text-[9px] uppercase tracking-wide ${format === item ? 'bg-white/12 text-white' : 'text-white/40 hover:text-white/75'}`}>
                {item}
              </button>
            ))}
          </div>
          <input
            value={value}
            disabled={Boolean(stop.locked)}
            aria-label={`${format.toUpperCase()} stop color`}
            onChange={(event) => {
              const next = event.target.value
              setDraft(next)
              const parsed = parseColorValue(next, format)
              if (parsed) {
                updateStop(stop.id, { color: parsed })
                setDraft(null)
              }
            }}
            onBlur={() => setDraft(null)}
            spellCheck={false}
            className={`${FIELD_CLASS} min-w-0 font-mono text-xs`}
          />
        </div>
      </div>

      <label className="grid gap-2">
        <span className={LABEL_CLASS}>Position <span className="float-right font-mono text-white/80">{Math.round(stop.position)}%</span></span>
        <input
          type="range"
          min={0}
          max={100}
          value={stop.position}
          disabled={Boolean(stop.locked)}
          onChange={(event) => updateStop(stop.id, { position: Number(event.target.value) })}
          aria-label="Stop position percent"
          className="w-full accent-white"
        />
      </label>

      <label className="grid gap-2">
        <span className={LABEL_CLASS}>Opacity <span className="float-right font-mono text-white/80">{Math.round((stop.alpha ?? 1) * 100)}%</span></span>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round((stop.alpha ?? 1) * 100)}
          disabled={Boolean(stop.locked)}
          onChange={(event) => updateStop(stop.id, { alpha: Number(event.target.value) / 100 })}
          aria-label="Stop opacity percent"
          className="w-full accent-white"
        />
      </label>

      <div className="grid gap-2">
        <span className={LABEL_CLASS}>Use a palette color</span>
        <div className="flex flex-wrap gap-1.5">
          {paletteStops.map((paletteStop) => (
            <button
              key={paletteStop.token}
              type="button"
              title={`${paletteStop.token} · ${paletteStop.color.toUpperCase()}`}
              aria-label={`Use ${paletteStop.token} ${paletteStop.color}`}
              disabled={Boolean(stop.locked)}
              onClick={() => updateStop(stop.id, { color: paletteStop.color, token: paletteStop.token })}
              className="size-7 rounded-md border border-white/20 shadow-sm transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-40"
              style={{ backgroundColor: paletteStop.color }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
