import { X } from 'lucide-react'
import { McpConnectPanel } from '@/features/design-system/components/McpConnectPanel'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'
import type { DesignSystem } from '@/features/design-system/api/designSystems'

interface IntegrationsModalProps {
  open: boolean
  onClose: () => void
  onOpenFigmaExport: () => void
  handoff: { ensureSaved: () => Promise<DesignSystem | null> }
}

export function IntegrationsModal(props: IntegrationsModalProps) {
  // Remount on open/close so a raw token created for the previous session is
  // never shown again after the dialog is reopened.
  return <IntegrationsModalContent key={props.open ? 'open' : 'closed'} {...props} />
}

function IntegrationsModalContent({ open, onClose, onOpenFigmaExport, handoff }: IntegrationsModalProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--neutral-background)]/80 p-4 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="integrations-title"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose()
        }}
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] border border-[var(--neutral-border)] bg-[var(--neutral-white)] shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-[var(--neutral-border)] px-5 py-4">
          <div>
            <h2
              id="integrations-title"
              className="text-sm font-semibold text-[var(--heading-primary)]"
            >
              Integrations
            </h2>
            <p className="mt-1 text-xs text-[var(--body-tertiary)]">
              Connect an AI client or move this palette into another tool.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close integrations"
            className="rounded-full p-2 text-[var(--body-tertiary)] hover:bg-[var(--bg-hover)] hover:text-[var(--heading-primary)]"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </header>

        <div className="grid gap-4 overflow-y-auto p-5">
          <section className="rounded-2xl border border-[var(--divider)] bg-[var(--neutral-surface-secondary)] p-4">
            <h3 className="text-sm font-medium text-[var(--heading-primary)]">Figma variables JSON</h3>
            <ol className="mt-3 list-inside list-decimal space-y-2 text-xs leading-relaxed text-[var(--body-primary)]">
              <li>
                Choose <strong>Export</strong> in the top bar.
              </li>
              <li>
                Select <strong>Figma variables JSON</strong>, then copy or download.
              </li>
              <li>
                To bring it back into this editor, choose{' '}
                <strong>Import palette / Figma JSON</strong>.
              </li>
            </ol>
            <p className="mt-3 text-xs leading-relaxed text-[var(--body-tertiary)]">
              This is Designer's Room's interchange JSON with light and dark token values. It is not
              Figma-native JSON and cannot be imported into a Figma file directly; direct file sync
              is not implemented yet. Import here accepts this interchange format, not raw Figma API
              responses.
            </p>
            <button
              type="button"
              onClick={onOpenFigmaExport}
              className={`${SUBTLE_BUTTON_CLASS} mt-4`}
            >
              Open Figma export
            </button>
          </section>

          <McpConnectPanel handoff={handoff} />
        </div>

        <footer className="flex justify-end border-t border-[var(--neutral-border)] px-5 py-4">
          <button type="button" onClick={onClose} className={SUBTLE_BUTTON_CLASS}>
            Close
          </button>
        </footer>
      </section>
    </div>
  )
}
