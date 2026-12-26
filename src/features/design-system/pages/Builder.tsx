import { Group, Panel, Separator, usePanelRef } from 'react-resizable-panels'
import { Cable, Menu, PanelRight, Sparkles, Upload } from 'lucide-react'
import { TopBar } from '@/features/design-system/components/TopBar'
import { LeftPanel } from '@/features/design-system/components/LeftPanel'
import { InterfacePreview } from '@/features/design-system/components/InterfacePreview'
import { PreviewCard } from '@/features/design-system/components/PreviewCard'
import { Seo } from '@/components/Seo'
import { PANEL_CLASS, SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'
import { usePaletteSync } from '@/features/design-system/hooks/usePaletteSync'

export function Builder({ embedded = false }: { embedded?: boolean }) {
  usePaletteSync()
  const controlsRef = usePanelRef()

  const controls = (
    <>
      <LeftPanel />
      <details className="mx-3 mb-3 rounded-xl border border-white/10 bg-black/10 p-2">
        <summary className="cursor-pointer text-xs font-medium">Contrast and color vision diagnostics</summary>
        <InterfacePreview />
      </details>
    </>
  )

  return (
    <div className={`design-editor relative flex ${embedded ? 'h-full min-h-0' : 'h-dvh min-h-[640px]'} flex-col overflow-hidden bg-[var(--neutral-background)] text-[var(--heading-primary)]`}>
      <Seo
        title="Craftroom · Designers Room"
        description="Build, preview, and export a complete color system."
        ogImage="/og/craftroom.webp"
        ogImageAlt="Designers Room Craftroom color system builder"
        noindex
      />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        {!embedded && <TopBar embedded={embedded} />}

        {!embedded && (
          <div className="design-subbar">
            <span className="design-subbar__label">
              <span className="design-subbar__dot" aria-hidden="true" />
              Craftroom
            </span>
            <div className="design-subbar__actions">
              <div className="hidden items-center gap-1 lg:flex" aria-label="Panel visibility">
                <button type="button" disabled className={SUBTLE_BUTTON_CLASS}>
                  <PanelRight className="size-3.5" aria-hidden="true" />
                  Controls
                </button>
              </div>
              <button type="button" disabled className={SUBTLE_BUTTON_CLASS} title="Generate a new complete palette">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Generate palette
              </button>
              <button type="button" disabled className={SUBTLE_BUTTON_CLASS}>
                Start from...
              </button>
              <button type="button" disabled className={SUBTLE_BUTTON_CLASS}>
                Copy AI prompt
              </button>
              <button type="button" disabled className={SUBTLE_BUTTON_CLASS}>
                Versions & review
              </button>
              <button type="button" disabled className={SUBTLE_BUTTON_CLASS} title="Import a Designers Room config or its Figma interchange JSON">
                <Upload className="size-3.5" aria-hidden="true" />
                Import palette JSON
              </button>
              <button type="button" disabled className={SUBTLE_BUTTON_CLASS}>
                <Cable className="size-3.5" aria-hidden="true" />
                Integrations
              </button>
              <button type="button" disabled className={SUBTLE_BUTTON_CLASS}>
                <Menu className="size-3.5" aria-hidden="true" />
                New palette
              </button>
            </div>
          </div>
        )}

        <Group orientation="horizontal" className="min-h-0 flex-1">
          <Panel defaultSize="80%" minSize="60%">
            <div className={`${PANEL_CLASS} h-full rounded-none border-r-0`}>
              <PreviewCard />
            </div>
          </Panel>

          <Separator className="design-separator w-1" />

          <Panel id="controls" defaultSize="20%" minSize="14%" collapsible collapsedSize="0%" panelRef={controlsRef}>
            <div className={`${PANEL_CLASS} h-full rounded-l-none border-r-0`}>{controls}</div>
          </Panel>
        </Group>
      </div>
    </div>
  )
}
