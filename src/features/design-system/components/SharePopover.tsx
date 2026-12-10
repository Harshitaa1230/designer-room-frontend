import { useState } from 'react'
import { Check, Copy, X } from 'lucide-react'
import { updateDesignSystemVisibility, designSystemError } from '@/features/design-system/api/designSystems'
import type { Visibility } from '@dr/color-engine'
import { Spinner } from '@/components/LoadingState'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'

const VISIBILITIES: { value: Visibility; label: string; hint: string }[] = [
  { value: 'private', label: 'Private', hint: 'Only you can open this palette.' },
  { value: 'unlisted', label: 'Unlisted', hint: 'Anyone with the link can open it.' },
  { value: 'public', label: 'Public', hint: 'Listed for anyone to discover.' },
]

interface SharePopoverProps {
  open: boolean
  systemId: string | null
  slug: string | null
  visibility: Visibility
  onClose: () => void
  onVisibilityChange: (visibility: Visibility) => void
}

export function SharePopover({ open, systemId, slug, visibility, onClose, onVisibilityChange }: SharePopoverProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  if (!open) return null

  const changeVisibility = async (next: Visibility) => {
    if (!systemId || next === visibility || busy) return
    setBusy(true)
    setError(null)
    try {
      const updated = await updateDesignSystemVisibility(systemId, next)
      onVisibilityChange(updated.visibility)
    } catch (cause) {
      setError(designSystemError(cause, 'Could not update visibility.'))
    } finally {
      setBusy(false)
    }
  }

  const copyLink = async () => {
    if (!slug) return
    await navigator.clipboard.writeText(`${window.location.origin}/s/${slug}`)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="absolute right-4 top-full z-40 mt-2 w-80 rounded-2xl border border-[var(--neutral-border)] bg-[var(--neutral-white)] p-4 shadow-2xl">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[var(--heading-primary)]">Share palette</p>
        <button type="button" onClick={onClose} aria-label="Close share" className="text-[var(--body-tertiary)] hover:text-[var(--heading-primary)]">
          <X className="size-4" />
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-1.5">
        {VISIBILITIES.map((item) => (
          <button
            key={item.value}
            type="button"
            disabled={busy || !systemId}
            onClick={() => void changeVisibility(item.value)}
            className={`rounded-xl border px-3 py-2 text-left transition-colors disabled:opacity-50 ${
              visibility === item.value
                ? 'border-[var(--border-accent)] bg-[var(--brand-primary-soft)]'
                : 'border-[var(--divider)] hover:border-[var(--neutral-border-strong)]'
            }`}
          >
            <span className="flex items-center gap-2 text-xs font-medium text-[var(--heading-primary)]">
              {item.label}
              {busy && visibility === item.value && <Spinner className="size-3" />}
            </span>
            <span className="mt-0.5 block text-[11px] text-[var(--body-tertiary)]">{item.hint}</span>
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-2 text-xs text-[var(--interactive-link)]">{error}</p>}

      <button
        type="button"
        onClick={() => void copyLink()}
        disabled={visibility === 'private' || !slug}
        className={`mt-3 w-full ${SUBTLE_BUTTON_CLASS}`}
      >
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        {copied ? 'Link copied' : 'Copy link'}
      </button>
    </div>
  )
}
