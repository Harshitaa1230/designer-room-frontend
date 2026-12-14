import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, MessageSquare, X } from 'lucide-react'
import { generatePalette, paletteTokens, type PaletteConfig } from '@dr/color-engine'
import {
  createDesignSystemReviewComment,
  createDesignSystemVersion,
  designSystemError,
  listDesignSystemReviewComments,
  listDesignSystemVersions,
  updateDesignSystemVersionReview,
  type DesignSystem,
  type DesignSystemReviewComment,
  type DesignSystemVersion,
  type ReviewStatus,
} from '@/features/design-system/api/designSystems'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'
import { Spinner } from '@/components/LoadingState'
import { resolveHarmonyConfig } from '@/features/design-system/state/harmony'

const REVIEW_LABELS: Record<ReviewStatus, string> = {
  DRAFT: 'Draft', IN_REVIEW: 'In review', APPROVED: 'Approved', CHANGES_REQUESTED: 'Changes requested',
}

function configTokens(config: PaletteConfig): Map<string, string> {
  return new Map(paletteTokens(generatePalette(resolveHarmonyConfig(config))).map(({ name, value }) => [name, value.toUpperCase()]))
}

function changedTokens(left: PaletteConfig, right: PaletteConfig) {
  const leftTokens = configTokens(left)
  const rightTokens = configTokens(right)
  return [...new Set([...leftTokens.keys(), ...rightTokens.keys()])]
    .map((token) => ({ token, from: leftTokens.get(token) ?? '—', to: rightTokens.get(token) ?? '—' }))
    .filter((change) => change.from !== change.to)
}

export function ReviewModal({
  open,
  systemId,
  canManage,
  canComment,
  onEnsureSaved,
  onClose,
}: {
  open: boolean
  systemId: string | null
  canManage: boolean
  canComment: boolean
  onEnsureSaved?: () => Promise<DesignSystem | null>
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const [selectedVersionNo, setSelectedVersionNo] = useState<number | null>(null)
  const [compareVersionNo, setCompareVersionNo] = useState<number | null>(null)
  const [versionName, setVersionName] = useState('Review snapshot')
  const [commentDraft, setCommentDraft] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionPending, setActionPending] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  const versionsQuery = useQuery({
    queryKey: ['design-system-versions', systemId],
    queryFn: () => listDesignSystemVersions(systemId!),
    enabled: open && Boolean(systemId),
    retry: false,
  })
  const versions = versionsQuery.data ?? []
  const activeVersionNo = versions.some((version) => version.versionNo === selectedVersionNo)
    ? selectedVersionNo!
    : versions[0]?.versionNo
  const activeVersion = versions.find((version) => version.versionNo === activeVersionNo)
  const otherVersion = versions.find((version) => version.versionNo === compareVersionNo && version.versionNo !== activeVersionNo)
    ?? versions.find((version) => version.versionNo !== activeVersionNo)
  const commentsQuery = useQuery({
    queryKey: ['design-system-review-comments', systemId, activeVersionNo],
    queryFn: () => listDesignSystemReviewComments(systemId!, activeVersionNo!),
    enabled: open && Boolean(systemId) && Boolean(activeVersionNo) && canComment,
    retry: false,
  })
  const changes = useMemo(
    () => activeVersion && otherVersion ? changedTokens(otherVersion.config, activeVersion.config) : [],
    [activeVersion, otherVersion],
  )

  useEffect(() => {
    if (!open) return
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previousFocusRef.current?.focus()
    }
  }, [open, onClose])

  if (!open || !systemId) return null

  const refreshQueries = async (versionNo?: number) => {
    await queryClient.invalidateQueries({ queryKey: ['design-system-versions', systemId] })
    if (versionNo) await queryClient.invalidateQueries({ queryKey: ['design-system-review-comments', systemId, versionNo] })
  }

  const saveVersion = async () => {
    if (!canManage || !versionName.trim() || actionPending) return
    setActionPending(true)
    setActionError(null)
    try {
      if (onEnsureSaved && !await onEnsureSaved()) throw new Error('Save the latest palette changes before creating a version.')
      const version = await createDesignSystemVersion(systemId, versionName.trim())
      setSelectedVersionNo(version.versionNo)
      setVersionName('')
      await refreshQueries(version.versionNo)
    } catch (error) {
      setActionError(designSystemError(error, 'Could not create this version.'))
    } finally {
      setActionPending(false)
    }
  }

  const changeStatus = async (version: DesignSystemVersion, status: ReviewStatus) => {
    if (actionPending) return
    setActionPending(true)
    setActionError(null)
    try {
      await updateDesignSystemVersionReview(systemId, version.versionNo, status)
      await refreshQueries(version.versionNo)
    } catch (error) {
      setActionError(designSystemError(error, 'Could not update the review status.'))
    } finally {
      setActionPending(false)
    }
  }

  const postComment = async () => {
    if (!activeVersion || !commentDraft.trim() || actionPending) return
    setActionPending(true)
    setActionError(null)
    try {
      const created = await createDesignSystemReviewComment(systemId, activeVersion.versionNo, commentDraft.trim())
      queryClient.setQueryData<DesignSystemReviewComment[]>(
        ['design-system-review-comments', systemId, activeVersion.versionNo],
        (previous = []) => [...previous, created],
      )
      setCommentDraft('')
    } catch (error) {
      setActionError(designSystemError(error, 'Could not post your review comment.'))
    } finally {
      setActionPending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" role="presentation" onClick={onClose}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="review-title" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => {
        if (event.key !== 'Tab') return
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
        if (!focusable?.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }} className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[var(--neutral-black)] text-[var(--heading-primary)] shadow-2xl">
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div><h2 id="review-title" className="text-sm font-semibold">Versions & review</h2><p className="mt-1 text-xs text-white/60">Compare named snapshots and discuss changes.</p></div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close versions and review" className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"><X className="size-4" aria-hidden="true" /></button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {versionsQuery.isPending ? <p className="flex items-center gap-2 py-8 text-sm text-white/60"><Spinner />Loading versions…</p> : versionsQuery.isError ? <p role="alert" className="text-sm text-rose-300">{designSystemError(versionsQuery.error, 'Could not load palette versions.')}</p> : versions.length === 0 ? <p className="text-sm text-white/60">No saved versions are available.</p> : (
            <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="space-y-4">
                {canManage && <div className="rounded-xl border border-white/10 bg-white/[0.025] p-3">
                  <label htmlFor="version-name" className="text-xs font-medium">Create named version</label>
                  <div className="mt-2 flex gap-2">
                    <input id="version-name" value={versionName} maxLength={80} onChange={(event) => setVersionName(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[var(--neutral-deep-black)] px-3 py-2 text-xs text-white" placeholder="e.g. Review approved" />
                    <button type="button" onClick={() => void saveVersion()} disabled={!versionName.trim() || actionPending} className={SUBTLE_BUTTON_CLASS}>{actionPending ? <Spinner className="size-3" /> : null}Save version</button>
                  </div>
                </div>}

                <div className="space-y-2" aria-label="Saved palette versions">
                  {versions.map((version) => <button key={version.id} type="button" onClick={() => setSelectedVersionNo(version.versionNo)} aria-pressed={activeVersionNo === version.versionNo} className={`w-full rounded-xl border p-3 text-left ${activeVersionNo === version.versionNo ? 'border-orange-400/60 bg-orange-500/10' : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05]'}`}>
                    <span className="flex items-center justify-between gap-3"><span className="min-w-0 truncate text-xs font-medium">{version.name} <span className="text-white/45">· v{version.versionNo}</span></span><span className="shrink-0 rounded-full bg-white/10 px-2 py-1 text-[10px] text-white/70">{REVIEW_LABELS[version.reviewStatus]}</span></span>
                    <span className="mt-1 block text-[10px] text-white/45">{new Date(version.createdAt).toLocaleString()}</span>
                  </button>)}
                </div>

                {canManage && activeVersion && <label className="block text-xs font-medium">Approval status<select disabled={actionPending} value={activeVersion.reviewStatus} onChange={(event) => void changeStatus(activeVersion, event.target.value as ReviewStatus)} className="mt-1.5 w-full rounded-lg border border-white/15 bg-[var(--neutral-deep-black)] px-3 py-2.5 text-xs text-white disabled:opacity-60">{Object.entries(REVIEW_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>}
              </div>

              <div className="space-y-4">
                {activeVersion && <section className="rounded-xl border border-white/10 bg-white/[0.025] p-3" aria-labelledby="version-compare-title">
                  <div className="flex flex-wrap items-center justify-between gap-2"><h3 id="version-compare-title" className="text-xs font-semibold">Side-by-side token changes</h3><label className="flex items-center gap-2 text-[11px] text-white/60">Compare with<select value={otherVersion?.versionNo ?? ''} onChange={(event) => setCompareVersionNo(event.target.value ? Number(event.target.value) : null)} className="max-w-40 rounded-md border border-white/15 bg-[var(--neutral-deep-black)] px-2 py-1.5 text-xs text-white">{versions.filter((version) => version.versionNo !== activeVersion.versionNo).map((version) => <option key={version.id} value={version.versionNo}>{version.name} · v{version.versionNo}</option>)}</select></label></div>
                  {otherVersion ? changes.length ? <div className="mt-3 max-h-64 overflow-auto rounded-lg border border-white/10"><table className="w-full text-left text-[10px]"><thead className="sticky top-0 bg-[var(--neutral-black)] text-white/55"><tr><th className="px-2 py-2 font-medium">Token</th><th className="px-2 py-2 font-medium">v{otherVersion.versionNo}</th><th className="px-2 py-2 font-medium">v{activeVersion.versionNo}</th></tr></thead><tbody>{changes.map((change) => <tr key={change.token} className="border-t border-white/5"><td className="px-2 py-1.5 font-mono text-white/65">{change.token}</td><td className="px-2 py-1.5 font-mono"><span className="mr-1 inline-block size-2 rounded-sm" style={{ backgroundColor: change.from }} aria-hidden="true" />{change.from}</td><td className="px-2 py-1.5 font-mono"><span className="mr-1 inline-block size-2 rounded-sm" style={{ backgroundColor: change.to }} aria-hidden="true" />{change.to}</td></tr>)}</tbody></table></div> : <p className="mt-3 text-xs text-white/55">These versions have the same generated tokens.</p> : <p className="mt-3 text-xs text-white/55">Save another named version to compare changes.</p>}
                </section>}

                {activeVersion && canComment && <section className="rounded-xl border border-white/10 bg-white/[0.025] p-3" aria-labelledby="review-comments-title">
                  <h3 id="review-comments-title" className="flex items-center gap-1.5 text-xs font-semibold"><MessageSquare className="size-3.5" aria-hidden="true" />Review notes · {activeVersion.name}</h3>
                  {commentsQuery.isError && <p role="alert" className="mt-2 text-xs text-rose-300">{designSystemError(commentsQuery.error, 'Could not load review notes.')}</p>}
                  <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">
                    {(commentsQuery.data ?? []).map((comment) => <article key={comment.id} className="rounded-lg border border-white/5 bg-black/15 p-2.5"><p className="whitespace-pre-wrap text-xs leading-relaxed text-white/80">{comment.body}</p><p className="mt-1.5 text-[10px] text-white/40">{comment.author.name} · {new Date(comment.createdAt).toLocaleString()}</p></article>)}
                    {commentsQuery.isSuccess && commentsQuery.data.length === 0 && <p className="text-xs text-white/45">No review notes yet.</p>}
                  </div>
                  <label htmlFor="review-comment" className="sr-only">Add a review note for {activeVersion.name}</label>
                  <textarea id="review-comment" value={commentDraft} onChange={(event) => setCommentDraft(event.target.value)} maxLength={2000} rows={3} placeholder="Leave a note about this version…" className="mt-3 w-full resize-y rounded-lg border border-white/10 bg-[var(--neutral-deep-black)] p-2.5 text-xs text-white outline-none focus:border-[var(--brand-primary)]/60" />
                  <div className="mt-2 flex items-center justify-between gap-2"><span className="text-[10px] text-white/40">{commentDraft.length}/2000</span><button type="button" onClick={() => void postComment()} disabled={!commentDraft.trim() || actionPending} className={SUBTLE_BUTTON_CLASS}><MessageSquare className="size-3.5" aria-hidden="true" />Post note</button></div>
                </section>}
              </div>
            </div>
          )}
          {actionError && <p role="alert" className="mt-4 text-xs text-rose-300">{actionError}</p>}
        </div>

        <footer className="flex justify-end border-t border-white/10 px-5 py-3"><button type="button" onClick={onClose} className={SUBTLE_BUTTON_CLASS}><Check className="size-3.5" aria-hidden="true" />Done</button></footer>
      </section>
    </div>
  )
}
