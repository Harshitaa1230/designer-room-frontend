import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ExternalLink, Plus, Trash2 } from 'lucide-react'
import { generatePalette } from '@dr/color-engine'
import {
  deleteDesignSystem,
  designSystemError,
  listDesignSystems,
} from '@/features/design-system/api/designSystems'
import { Seo } from '@/components/Seo'
import { Spinner } from '@/components/LoadingState'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'

export function DesignSystemsDashboard() {
  const queryClient = useQueryClient()
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const query = useQuery({ queryKey: ['design-systems'], queryFn: listDesignSystems, retry: false })

  const remove = useMutation({
    mutationFn: deleteDesignSystem,
    onSuccess: () => {
      setConfirmId(null)
      setActionError(null)
      void queryClient.invalidateQueries({ queryKey: ['design-systems'] })
    },
    onError: (error) => setActionError(designSystemError(error, 'Could not delete this palette.')),
  })

  return (
    <div className="w-full px-6 pt-28 pb-16 sm:px-10 md:px-16">
      <Seo title="My design systems · Designers Room" noindex />
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[32px] leading-tight font-medium tracking-[-0.03em] text-[var(--text-primary)] sm:text-[40px]">
              My design systems
            </h1>
            <p className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-[var(--text-body)]">
              Every palette you saved, ready to open or delete.
            </p>
          </div>
          <Link to="/craftroom" className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 text-sm">
            <Plus className="size-4" aria-hidden="true" />
            New palette
          </Link>
        </header>

        {actionError && (
          <p role="alert" className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent-text)]">
            {actionError}
          </p>
        )}

        {query.isPending ? (
          <div className="flex items-center gap-2 py-16 text-sm text-[var(--text-muted)]"><Spinner /> Loading your palettes…</div>
        ) : query.isError ? (
          <div className="space-y-3 py-10">
            <p role="alert" className="text-sm text-[var(--accent-text)]">
              {designSystemError(query.error, 'Could not load your design systems.')}
            </p>
            <button type="button" onClick={() => void query.refetch()} className={SUBTLE_BUTTON_CLASS}>Try again</button>
          </div>
        ) : query.data.length === 0 ? (
          <div className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 py-16 text-center">
            <h2 className="text-lg font-medium text-[var(--text-primary)]">No saved palettes yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-body)]">
              Build a palette in the Craftroom and save it here when you are ready.
            </p>
            <Link to="/craftroom" className={`mt-5 inline-flex ${SUBTLE_BUTTON_CLASS}`}>
              New palette
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {query.data.map((system) => {
              const palette = generatePalette(system.config)
              const strip = [
                palette.primary[600],
                palette.secondary[600],
                palette.accent[600],
                palette.neutral[600],
                palette.semantic.success,
              ]
              return (
                <li key={system.id} className="rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
                  <div className="flex h-10 overflow-hidden rounded-xl border border-[var(--border-card)]" aria-hidden="true">
                    {strip.map((color, index) => (
                      <span key={index} className="flex-1" style={{ backgroundColor: color }} />
                    ))}
                  </div>
                  <h2 className="mt-4 truncate text-base font-medium text-[var(--text-primary)]">{system.name}</h2>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Updated {new Date(system.updatedAt).toLocaleDateString()} · {system.visibility}
                  </p>

                  {confirmId === system.id ? (
                    <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-accent)] bg-[var(--accent-wash)] px-3 py-2">
                      <span className="text-xs text-[var(--accent-text)]">Delete this palette?</span>
                      <button
                        type="button"
                        onClick={() => remove.mutate(system.id)}
                        disabled={remove.isPending}
                        className="text-xs font-semibold text-[var(--text-primary)] underline underline-offset-2 disabled:opacity-50"
                      >
                        {remove.isPending ? 'Deleting…' : 'Delete'}
                      </button>
                      <button type="button" onClick={() => setConfirmId(null)} className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 flex gap-2">
                      <Link to={`/craftroom?id=${system.id}`} className={`flex-1 ${SUBTLE_BUTTON_CLASS}`}>
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                        Open
                      </Link>
                      <button type="button" onClick={() => setConfirmId(system.id)} className={`${SUBTLE_BUTTON_CLASS} px-3`} aria-label={`Delete ${system.name}`}>
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
