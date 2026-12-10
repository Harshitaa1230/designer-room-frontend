import { X } from 'lucide-react'
import {
  generatePaletteV1,
  generatePaletteV2,
  type GeneratedPalette,
  type PaletteConfig,
} from '@dr/color-engine'
import { PRIMARY_BUTTON_CLASS, SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'

interface UpgradeDialogProps {
  open: boolean
  config: PaletteConfig
  onClose: () => void
  onConfirm: () => void
}

function sample(palette: GeneratedPalette, path: string): string {
  const parts = path.split('.')
  if (parts[0] === 'semantic') return palette.semantic[parts[1] as keyof typeof palette.semantic]
  return palette[parts[0] as 'primary'][Number(parts[1]) as 50]
}

export function UpgradeDialog({ open, config, onClose, onConfirm }: UpgradeDialogProps) {
  if (!open) return null

  const before = generatePaletteV1(config)
  const after = generatePaletteV2(config)
  const rows = [
    'primary.50',
    'primary.500',
    'primary.600',
    'primary.950',
    'neutral.50',
    'neutral.950',
    'semantic.success',
    'semantic.error',
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--neutral-background)]/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="upgrade-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-lg rounded-[24px] border border-[var(--neutral-border)] bg-[var(--neutral-white)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="upgrade-title" className="text-base font-semibold text-[var(--heading-primary)]">
              Upgrade to Color Engine v2
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--body-tertiary)]">
              New generation uses gamut-aware chroma, contrast solving, and richer dark palettes. Existing v1 projects stay untouched until you confirm.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-[var(--body-tertiary)] hover:text-[var(--heading-primary)]">
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-[1fr_auto_auto_auto] items-center gap-x-3 gap-y-2 text-[11px]">
          <span className="font-semibold uppercase tracking-[0.08em] text-[var(--body-placeholder)]">Token</span>
          <span className="font-semibold uppercase tracking-[0.08em] text-[var(--body-placeholder)]">v1</span>
          <span className="font-semibold uppercase tracking-[0.08em] text-[var(--body-placeholder)]">v2</span>
          <span className="font-semibold uppercase tracking-[0.08em] text-[var(--body-placeholder)]">Change</span>
          {rows.map((path) => {
            const beforeColor = sample(before, path)
            const afterColor = sample(after, path)
            const changed = beforeColor.toLowerCase() !== afterColor.toLowerCase()
            return (
              <div key={path} className="contents">
                <span className="font-mono text-[var(--body-primary)]">{path}</span>
                <span className="flex items-center gap-1.5 font-mono text-[var(--body-tertiary)]">
                  <span className="size-3 rounded-full border border-[var(--divider)]" style={{ backgroundColor: beforeColor }} />
                  {beforeColor}
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[var(--body-primary)]">
                  <span className="size-3 rounded-full border border-[var(--divider)]" style={{ backgroundColor: afterColor }} />
                  {afterColor}
                </span>
                <span className={changed ? 'text-[var(--interactive-link)]' : 'text-[var(--body-placeholder)]'}>
                  {changed ? 'Changed' : 'Same'}
                </span>
              </div>
            )
          })}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={SUBTLE_BUTTON_CLASS}>
            Keep v1
          </button>
          <button type="button" onClick={onConfirm} className={PRIMARY_BUTTON_CLASS}>
            Upgrade palette
          </button>
        </div>
      </div>
    </div>
  )
}
