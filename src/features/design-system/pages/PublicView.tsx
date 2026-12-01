import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { designSystemError, forkDesignSystem, getPublicSystem } from '@/features/design-system/api/designSystems'
import { Builder } from '@/features/design-system/pages/Builder'
import { LoginPrompt } from '@/features/design-system/components/LoginPrompt'
import { FullScreenLoader } from '@/components/LoadingState'
import { Seo } from '@/components/Seo'
import { rememberAuthRedirect } from '@/lib/authRedirect'
import { useAuthStore } from '@/store/auth'
import { consumePendingBuilderAction, rememberPendingBuilderAction } from '@/features/design-system/state/pendingAction'

export function PublicView() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const status = useAuthStore((state) => state.status)
  const [loginOpen, setLoginOpen] = useState(false)
  const [forkError, setForkError] = useState<string | null>(null)
  const pendingHandledRef = useRef(false)

  const query = useQuery({
    queryKey: ['public-design-system', slug],
    queryFn: () => getPublicSystem(slug!),
    enabled: Boolean(slug),
    retry: false,
  })

  const fork = useCallback(
    async (id: string) => {
      try {
        setForkError(null)
        const system = await forkDesignSystem(id)
        navigate(`/craftroom?id=${system.id}`)
      } catch (error) {
        setForkError(designSystemError(error, 'Could not fork this palette.'))
      }
    },
    [navigate],
  )

  const handleFork = useCallback(() => {
    if (!query.data) return
    if (status !== 'authed') {
      setLoginOpen(true)
      return
    }
    void fork(query.data.id)
  }, [fork, query.data, status])

  useEffect(() => {
    if (status !== 'authed' || pendingHandledRef.current || !query.data) return
    pendingHandledRef.current = true
    const action = consumePendingBuilderAction()
    if (action?.kind === 'fork' && action.systemId === query.data.id) {
      void Promise.resolve().then(() => fork(query.data.id))
    }
  }, [fork, query.data, status])

  if (query.isPending || status === 'restoring') {
    return <FullScreenLoader label="Opening palette…" />
  }

  if (query.isError || !query.data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center text-[var(--text-primary)]">
        <Seo title="Palette not found · Designers Room" noindex />
        <h1 className="text-3xl font-semibold">Palette not found</h1>
        <p className="text-sm text-[var(--text-body)]">
          {designSystemError(query.error, 'This palette is unavailable or no longer shared.')}
        </p>
        <Link to="/" className="btn-3d px-5 py-2.5 text-sm">Back home</Link>
      </div>
    )
  }

  return (
    <>
      <Builder key={slug} readOnly initialSystem={query.data} onFork={handleFork} />
      {forkError && (
        <div role="alert" className="fixed right-4 bottom-4 z-50 rounded-xl border border-[var(--border-accent)] bg-[var(--bg-card)] px-4 py-3 text-sm text-[var(--accent-text)] shadow-2xl">
          {forkError}
        </div>
      )}
      {loginOpen && (
        <LoginPrompt
          message="Sign in to fork this palette and make it your own."
          onClose={() => setLoginOpen(false)}
          onContinue={() => {
            rememberPendingBuilderAction({ kind: 'fork', systemId: query.data!.id })
            rememberAuthRedirect(`/s/${slug}`)
            setLoginOpen(false)
          }}
        />
      )}
    </>
  )
}
