import { Moon, Sun } from 'lucide-react'
import { toCSS } from '@/core/gradient'
import type { Gradient } from '@/core/gradient'

export type GradientPreviewMode = 'dark' | 'light'

export function PreviewCanvas({
  gradient,
  mode,
  onModeChange,
}: {
  gradient: Gradient
  mode: GradientPreviewMode
  onModeChange: (mode: GradientPreviewMode) => void
}) {
  const declarations = toCSS(gradient)

  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[var(--neutral-deep-black)]">
      <div className="flex items-center justify-between border-b border-white/8 px-4 py-3 sm:px-5">
        <div>
          <h2 className="text-sm font-medium text-white">Live preview</h2>
          <p className="mt-0.5 text-xs text-white/45">The preview updates as you edit stops.</p>
        </div>
        <button
          type="button"
          onClick={() => onModeChange(mode === 'dark' ? 'light' : 'dark')}
          className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-white/75 transition hover:bg-white/[0.09] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          aria-label={`Preview ${mode === 'dark' ? 'light' : 'dark'} background`}
        >
          {mode === 'dark' ? <Sun className="size-3.5" aria-hidden="true" /> : <Moon className="size-3.5" aria-hidden="true" />}
          {mode === 'dark' ? 'Light backdrop' : 'Dark backdrop'}
        </button>
      </div>
      <div className={`p-4 sm:p-6 ${mode === 'dark' ? 'bg-[var(--neutral-deep-black)]' : 'bg-[var(--neutral-background)]'}`}>
        <style>{`.gradient-preview-surface { ${declarations} }`}</style>
        <div
          className="gradient-preview-surface flex min-h-[300px] items-end overflow-hidden rounded-xl border border-black/10 p-5 shadow-2xl sm:min-h-[400px] sm:p-8"
          role="img"
          aria-label={`Preview of ${gradient.name}, a ${gradient.type} gradient with ${gradient.stops.length} color stops`}
        >
          <div className="rounded-lg border border-white/25 bg-black/20 px-3 py-2 text-white shadow-sm backdrop-blur-md">
            <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-white/70">Gradient</span>
            <span className="mt-1 block text-sm font-medium">{gradient.name || 'Untitled gradient'}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-white/8 px-4 py-2.5 text-[11px] text-white/45 sm:px-5">
        <span>{gradient.type === 'linear' || gradient.type === 'repeating-linear' ? `${gradient.angle}°` : 'Radial'}</span>
        <span>Interpolated in {gradient.colorSpace === 'oklch' ? 'OKLCH' : 'sRGB'}</span>
      </div>
    </section>
  )
}
