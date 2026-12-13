import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Eye, GitFork, Heart, MessageSquare, UserCheck, UserPlus } from 'lucide-react'
import {
  designSystemError,
  forkDesignSystem,
  getDesignSystemEngagement,
  getPublicSystem,
  recordDesignSystemView,
  toggleDesignSystemLike,
  toggleFollow,
  type DesignSystemEngagement,
} from '@/features/design-system/api/designSystems'
import { Builder } from '@/features/design-system/pages/Builder'
import { LoginPrompt } from '@/features/design-system/components/LoginPrompt'
import { ReviewModal } from '@/features/design-system/components/ReviewModal'
import { FullScreenLoader } from '@/components/LoadingState'
import { Seo } from '@/components/Seo'
import { rememberAuthRedirect } from '@/lib/authRedirect'
import { useAuthStore } from '@/store/auth'
import { consumePendingBuilderAction, rememberPendingBuilderAction } from '@/features/design-system/state/pendingAction'

const LOGIN_COPY = {
  fork: 'Sign in to fork this palette and make it your own.',
  like: 'Sign in to like this palette and support its designer.',
  follow: 'Sign in to follow this designer and see their new palettes.',
  review: 'Sign in to compare palette versions and leave review notes.',
} as const

type LoginReason = keyof typeof LOGIN_COPY

function formatCount(value: number): string {
  return value < 10_000
    ? value.toLocaleString()
    : new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

export function PublicView() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const status = useAuthStore((state) => state.status)
  const viewerId = useAuthStore((state) => state.user?.id)
  const [loginOpen, setLoginOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [loginReason, setLoginReason] = useState<LoginReason>('fork')
  const [forkError, setForkError] = useState<string | null>(null)
  const [engagementOverride, setEngagementOverride] = useState<{
    id: string
    data: DesignSystemEngagement
  } | null>(null)
  const [engagementError, setEngagementError] = useState<string | null>(null)
  const [engagementBusy, setEngagementBusy] = useState<'like' | 'follow' | null>(null)
  const pendingHandledRef = useRef(false)
  const viewTrackedRef = useRef<string | null>(null)
  const closeReview = useCallback(() => setReviewOpen(false), [])

  const query = useQuery({
    queryKey: ['public-design-system', slug],
    queryFn: () => getPublicSystem(slug!),
    enabled: Boolean(slug),
    retry: false,
  })

  const system = query.data
  const author = system?.author
  const isOwner = Boolean(author && viewerId === author.id)

  const engagementQuery = useQuery({
    queryKey: ['design-system-engagement', system?.id],
    queryFn: () => getDesignSystemEngagement(system!.id),
    enabled: status === 'authed' && Boolean(system) && !isOwner,
    retry: false,
  })

  const engagement =
    engagementOverride && engagementOverride.id === system?.id
      ? engagementOverride.data
      : engagementQuery.data ?? null

  // Count one open per palette per page load. Wait for the session to settle so
  // an owner's own open is not counted before `viewerId` is known.
  useEffect(() => {
    if (!system || status === 'restoring' || viewTrackedRef.current === system.id) return
    if (system.author && system.author.id === viewerId) return
    viewTrackedRef.current = system.id
    void recordDesignSystemView(system.id).catch(() => undefined)
  }, [system, status, viewerId])

  const fork = useCallback(
    async (id: string) => {
      try {
        setForkError(null)
        const forked = await forkDesignSystem(id)
        navigate(`/craftroom?id=${forked.id}`)
      } catch (error) {
        setForkError(designSystemError(error, 'Could not fork this palette.'))
      }
    },
    [navigate],
  )

  const requireLogin = (reason: LoginReason) => {
    setLoginReason(reason)
    setLoginOpen(true)
  }

  const handleFork = useCallback(() => {
    if (!query.data) return
    if (status !== 'authed') {
      setLoginReason('fork')
      setLoginOpen(true)
      return
    }
    void fork(query.data.id)
  }, [fork, query.data, status])

  const handleLike = async () => {
    if (!system) return
    if (status !== 'authed') return requireLogin('like')
    if (engagementBusy) return
    setEngagementBusy('like')
    setEngagementError(null)
    try {
      const result = await toggleDesignSystemLike(system.id)
      setEngagementOverride({
        id: system.id,
        data: {
          liked: result.liked,
          likeCount: result.likeCount,
          following: engagement?.following ?? false,
          followerCount: engagement?.followerCount ?? 0,
          viewCount: engagement?.viewCount ?? system.viewCount ?? 0,
        },
      })
    } catch (error) {
      setEngagementError(designSystemError(error, 'Could not update your like.'))
    } finally {
      setEngagementBusy(null)
    }
  }

  const handleFollow = async () => {
    if (!author) return
    if (status !== 'authed') return requireLogin('follow')
    if (engagementBusy) return
    setEngagementBusy('follow')
    setEngagementError(null)
    try {
      const result = await toggleFollow(author.id)
      setEngagementOverride({
        id: system!.id,
        data: {
          liked: engagement?.liked ?? false,
          likeCount: engagement?.likeCount ?? 0,
          following: result.following,
          followerCount: result.followerCount,
          viewCount: engagement?.viewCount ?? system?.viewCount ?? 0,
        },
      })
    } catch (error) {
      setEngagementError(designSystemError(error, 'Could not update this follow.'))
    } finally {
      setEngagementBusy(null)
    }
  }

  useEffect(() => {
    if (status !== 'authed' || pendingHandledRef.current || !query.data) return
    pendingHandledRef.current = true
    const action = consumePendingBuilderAction()
    if (action?.kind === 'fork' && action.systemId === query.data.id) {
      void Promise.resolve().then(() => fork(query.data.id))
    }
  }, [fork, query.data, status])

  if (query.isPending || status === 'restoring') {
    return <FullScreenLoader label="Opening palette..." />
  }

  if (query.isError || !query.data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center text-[var(--heading-primary)]">
        <Seo title="Palette not found · Designers Room" noindex />
        <h1 className="text-3xl font-semibold">Palette not found</h1>
        <p className="text-sm text-[var(--body-primary)]">
          {designSystemError(query.error, 'This palette is unavailable or no longer shared.')}
        </p>
        <Link to="/" className="site-cta site-cta--primary">Back home</Link>
      </div>
    )
  }

  const likeCount = engagement?.likeCount
  const followerCount = engagement?.followerCount
  const viewCount = engagement?.viewCount ?? query.data.viewCount ?? 0

  return (
    <>
      <Builder key={slug} readOnly initialSystem={query.data} onFork={handleFork} />

      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-[var(--neutral-border)] bg-[var(--neutral-white)]/95 px-2 py-1.5 text-sm shadow-2xl backdrop-blur">
          <span
            className="inline-flex items-center gap-1.5 px-2 text-xs text-[var(--body-tertiary)]"
            title={`${viewCount.toLocaleString()} views`}
          >
            <Eye className="size-4" aria-hidden="true" />
            {formatCount(viewCount)}
          </span>

          <span className="h-4 w-px bg-[var(--divider)]" aria-hidden="true" />

          <button
            type="button"
            onClick={() => void handleLike()}
            disabled={isOwner || engagementBusy !== null}
            aria-pressed={engagement?.liked ?? false}
            title={isOwner ? 'You cannot like your own palette' : 'Like this palette'}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-[var(--heading-primary)] transition-colors hover:bg-[var(--bg-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Heart
              className={`size-4 ${engagement?.liked ? 'fill-current text-rose-500' : ''}`}
              aria-hidden="true"
            />
            {likeCount === undefined ? 'Like' : formatCount(likeCount)}
          </button>

          {author && !isOwner && (
            <button
              type="button"
              onClick={() => void handleFollow()}
              disabled={engagementBusy !== null}
              aria-pressed={engagement?.following ?? false}
              title={`Follow ${author.name}`}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-[var(--heading-primary)] transition-colors hover:bg-[var(--bg-hover)] disabled:cursor-wait disabled:opacity-60"
            >
              {engagement?.following ? (
                <UserCheck className="size-4 text-emerald-500" aria-hidden="true" />
              ) : (
                <UserPlus className="size-4" aria-hidden="true" />
              )}
              {engagement?.following ? 'Following' : 'Follow'}
              {followerCount !== undefined && (
                <span className="text-[var(--body-tertiary)]">? {formatCount(followerCount)}</span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => status === 'authed' ? setReviewOpen(true) : requireLogin('review')}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium text-[var(--heading-primary)] transition-colors hover:bg-[var(--bg-hover)]"
            aria-label={status === 'authed' ? 'Open palette versions and review notes' : 'Sign in to review this palette'}
          >
            <MessageSquare className="size-4" aria-hidden="true" />
            Review
          </button>

          {!author?.id && (
            <span className="inline-flex items-center gap-1.5 px-2 text-xs font-medium text-[var(--heading-primary)]">
              <GitFork className="size-4" aria-hidden="true" />
              Fork
            </span>
          )}
        </div>
      </div>

      {(forkError || engagementError) && (
        <div role="alert" className="fixed right-4 bottom-20 z-50 rounded-xl border border-[var(--border-accent)] bg-[var(--neutral-white)] px-4 py-3 text-sm text-[var(--interactive-link)] shadow-2xl">
          {forkError ?? engagementError}
        </div>
      )}

      {status === 'authed' && (
        <ReviewModal
          open={reviewOpen}
          systemId={query.data!.id}
          canManage={isOwner}
          canComment
          onClose={closeReview}
        />
      )}

      {loginOpen && (
        <LoginPrompt
          message={LOGIN_COPY[loginReason]}
          onClose={() => setLoginOpen(false)}
          onContinue={() => {
            if (loginReason === 'fork') {
              rememberPendingBuilderAction({ kind: 'fork', systemId: query.data!.id })
            }
            rememberAuthRedirect(`/s/${slug}`)
            setLoginOpen(false)
          }}
        />
      )}
    </>
  )
}
