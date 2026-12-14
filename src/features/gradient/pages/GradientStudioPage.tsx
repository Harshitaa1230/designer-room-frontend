import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, Blend, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { generatePalette } from '@dr/color-engine'
import { subscribeToPaletteChanges, syncFromPalette } from '@/core/gradient'
import { Seo } from '@/components/Seo'
import { resolveHarmonyConfig } from '@/features/design-system/state/harmony'
import {
  AngleControl,
  ColorSpaceSelect,
  GradientToolbar,
  PaletteModePicker,
  StopInspector,
  TypeSwitcher,
} from '@/features/gradient/components/GradientControls'
import { GradientBar } from '@/features/gradient/components/GradientBar'
import { PreviewCanvas, type GradientPreviewMode } from '@/features/gradient/components/PreviewCanvas'
import { useGradientStore } from '@/features/gradient/state/useGradientStore'
import { usePaletteStore } from '@/features/design-system/state/usePaletteStore'

const PANEL_CLASS = 'rounded-2xl border border-white/10 bg-[var(--neutral-deep-black)]'

function GradientNameField({ name, onCommit }: { name: string; onCommit: (name: string) => void }) {
  const [draft, setDraft] = useState(name)
  return (
    <input
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => {
        if (draft !== name) onCommit(draft)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.currentTarget.blur()
      }}
      aria-label="Gradient name"
      maxLength={100}
      className="mt-1 w-full max-w-[320px] truncate bg-transparent text-lg font-medium tracking-tight text-white outline-none placeholder:text-white/30 focus-visible:ring-1 focus-visible:ring-white/30 sm:text-xl"
      placeholder="Untitled gradient"
    />
  )
}

export function GradientStudioPage({ embedded = false }: { embedded?: boolean }) {
  const gradient = useGradientStore((state) => state.gradient)
  const selectedStopId = useGradientStore((state) => state.selectedStopId)
  const setName = useGradientStore((state) => state.setName)
  const setType = useGradientStore((state) => state.setType)
  const setAngle = useGradientStore((state) => state.setAngle)
  const setColorSpace = useGradientStore((state) => state.setColorSpace)
  const applyPaletteMode = useGradientStore((state) => state.applyPaletteMode)
  const paletteConfig = usePaletteStore((state) => state.config)
  const systemId = usePaletteStore((state) => state.systemId)
  const [previewMode, setPreviewMode] = useState<GradientPreviewMode>('dark')
  const paletteId = systemId ?? 'local-palette'
  const resolvedPaletteConfig = useMemo(() => resolveHarmonyConfig(paletteConfig), [paletteConfig])
  const palette = useMemo(() => generatePalette(resolvedPaletteConfig, 0, 'light'), [resolvedPaletteConfig])
  const selectedStop = gradient.stops.find((stop) => stop.id === selectedStopId) ?? gradient.stops[0]
  const isRadial = gradient.type.endsWith('radial')
  const currentPaletteMode = gradient.source?.mode ?? 'ordered'

  useEffect(() => {
    const paletteState = usePaletteStore.getState()
    const current = useGradientStore.getState().gradient
    const paletteSourceId = paletteState.systemId ?? 'local-palette'
    const withCurrentSource = current.source?.linked && current.source.paletteId !== paletteSourceId
      ? { ...current, source: { ...current.source, paletteId: paletteSourceId } }
      : current
    const synced = syncFromPalette(withCurrentSource, generatePalette(resolveHarmonyConfig(paletteState.config), 0, 'light'))
    if (JSON.stringify(synced) !== JSON.stringify(current)) useGradientStore.getState().syncGradient(synced)

    return subscribeToPaletteChanges({
      subscribe: (listener) => usePaletteStore.subscribe((state, previous) => {
        if (state.config !== previous.config || state.systemId !== previous.systemId) listener()
      }),
      getGradient: () => {
        const gradientState = useGradientStore.getState().gradient
        const nextPaletteId = usePaletteStore.getState().systemId ?? 'local-palette'
        return gradientState.source?.linked && gradientState.source.paletteId !== nextPaletteId
          ? { ...gradientState, source: { ...gradientState.source, paletteId: nextPaletteId } }
          : gradientState
      },
      getPalette: () => generatePalette(resolveHarmonyConfig(usePaletteStore.getState().config), 0, 'light'),
      setGradient: (next) => useGradientStore.getState().syncGradient(next),
    })
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return
      const target = event.target as HTMLElement | null
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
      const key = event.key.toLowerCase()
      if (key === 'z') {
        event.preventDefault()
        if (event.shiftKey) useGradientStore.getState().redo()
        else useGradientStore.getState().undo()
      } else if (key === 'y') {
        event.preventDefault()
        useGradientStore.getState().redo()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <main className={`${embedded ? 'h-full min-h-0 overflow-y-auto' : 'min-h-dvh'} bg-[var(--neutral-background)] px-4 pb-10 text-white sm:px-6 lg:px-10`}>
      <Seo title="Gradient Studio · Designers Room" description="Build and tune color gradients in Gradient Studio." noindex />
      <header className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 border-b border-white/8 py-4 sm:py-5">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/craftroom" className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/65 transition hover:bg-white/10 hover:text-white" aria-label="Back to Craftroom">
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em] text-white/35">
              Designers Room <ChevronRight className="size-3" aria-hidden="true" /> Gradient Studio
            </div>
            <GradientNameField key={gradient.name} name={gradient.name} onCommit={setName} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/craftroom" className="hidden text-xs text-white/45 transition hover:text-white sm:inline-flex">Open Craftroom</Link>
          <span className="hidden h-5 w-px bg-white/10 sm:block" aria-hidden="true" />
          <GradientToolbar palette={palette} paletteId={paletteId} />
        </div>
      </header>

      <div className="mx-auto grid max-w-[1600px] grid-cols-1 items-start gap-4 py-4 sm:gap-5 sm:py-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="min-w-0 space-y-4 sm:space-y-5" aria-label="Gradient canvas and stops">
          <PreviewCanvas gradient={gradient} mode={previewMode} onModeChange={setPreviewMode} />
          <section className={`${PANEL_CLASS} px-4 py-2 sm:px-5`} aria-label="Edit gradient stops">
            <div className="flex items-center justify-between gap-3 pt-3">
              <div>
                <h2 className="text-sm font-medium text-white">Color stops</h2>
                <p className="mt-1 text-xs text-white/40">Drag to position, or click the gradient to add a color.</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/8 bg-white/[0.03] px-2.5 py-1 text-[10px] text-white/45">
                <Blend className="size-3" aria-hidden="true" /> {gradient.stops.length} stops
              </span>
            </div>
            <GradientBar gradient={gradient} />
          </section>
        </section>

        <aside className={`${PANEL_CLASS} grid gap-5 p-4 sm:p-5`} aria-label="Gradient settings">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium text-white">Gradient settings</h2>
              <p className="mt-1 text-xs text-white/40">Shape, color blending, and palette source.</p>
            </div>
            <span className="rounded-full border border-white/10 px-2 py-1 text-[9px] uppercase tracking-wide text-white/40">{isRadial ? 'Radial' : 'Linear'}</span>
          </div>

          <TypeSwitcher type={gradient.type} onChange={setType} />
          <AngleControl angle={gradient.angle} disabled={isRadial} onChange={setAngle} />
          <ColorSpaceSelect value={gradient.colorSpace} onChange={setColorSpace} />
          <div className="border-t border-white/8 pt-4">
            <PaletteModePicker
              palette={palette}
              paletteId={paletteId}
              mode={currentPaletteMode}
              onChange={applyPaletteMode}
            />
            {gradient.source?.linked && (
              <p className="mt-2 text-[10px] text-emerald-300/70">Linked to {gradient.source.paletteId === 'local-palette' ? 'the current palette' : 'your saved palette'} · changes sync automatically</p>
            )}
          </div>
          <StopInspector stop={selectedStop} palette={palette} />
        </aside>
      </div>
      <footer className="mx-auto flex max-w-[1600px] items-center justify-between border-t border-white/8 py-4 text-[10px] text-white/30">
        <span>Gradient Studio</span>
        <span>Local editing · Saving and sharing arrive in the next phase</span>
      </footer>
    </main>
  )
}
