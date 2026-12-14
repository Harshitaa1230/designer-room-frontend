import { useState, type ComponentType } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Activity,
  ExternalLink,
  Eye,
  GitFork,
  Heart,
  Layers,
  LogOut,
  MonitorSmartphone,
  Palette,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react'
import { generatePalette } from '@dr/color-engine'
import { resolveHarmonyConfig } from '@/features/design-system/state/harmony'
import {
  deleteDesignSystem,
  designSystemError,
  listDesignSystems,
} from '@/features/design-system/api/designSystems'
import { getDashboardStats, type DashboardStats } from '@/features/design-system/api/dashboard'
import { logout, logoutAll, messageOf } from '@/lib/api'
import { Seo } from '@/components/Seo'
import { Spinner } from '@/components/LoadingState'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'
import { useAuthStore } from '@/store/auth'

const LIVE_REFRESH_MS = 15_000

const compactFormatter = new Intl.NumberFormat(undefined, {
  notation: 'compact',
  maximumFractionDigits: 1,
})

function formatCount(value: number): string {
  return value < 10_000 ? value.toLocaleString() : compactFormatter.format(value)
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return new Date(iso).toLocaleDateString()
}

interface StatCardProps {
  label: string
  value: number | undefined
  detail: string
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>
}

function StatCard({ label, value, detail, icon: Icon }: StatCardProps) {
  return (
    <div className="rounded-[18px] border border-[var(--divider)] bg-[var(--neutral-white)] p-4">
      <div className="flex items-center gap-2 text-[var(--body-tertiary)]">
        <Icon className="size-4 shrink-0" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide uppercase">{label}</span>
      </div>
      <p className="mt-3 text-3xl leading-none font-semibold tracking-[-0.03em] text-[var(--heading-primary)]">
        {value === undefined ? '—' : formatCount(value)}
      </p>
      <p className="mt-2 text-xs text-[var(--body-tertiary)]">{detail}</p>
    </div>
  )
}

function StatsOverview({
  stats,
  isFetching,
  isError,
  onRetry,
}: {
  stats: DashboardStats | undefined
  isFetching: boolean
  isError: boolean
  onRetry: () => void
}) {
  const totals = stats?.totals

  const cards: StatCardProps[] = [
    {
      label: 'Designs posted',
      value: totals?.designs,
      detail: totals ? `${formatCount(totals.published)} public · ${formatCount(totals.drafts)} private` : 'Your saved work',
      icon: Palette,
    },
    {
      label: 'People using',
      value: totals?.peopleUsing,
      detail: totals
        ? `${formatCount(totals.forksReceived)} ${totals.forksReceived === 1 ? 'remix' : 'remixes'} received`
        : 'Remixes of your palettes',
      icon: GitFork,
    },
    {
      label: 'Followers',
      value: totals?.followers,
      detail: totals ? `${formatCount(totals.following)} following` : 'Designers watching you',
      icon: Users,
    },
    {
      label: 'Likes received',
      value: totals?.likesReceived,
      detail: 'Across all your palettes',
      icon: Heart,
    },
    {
      label: 'Total views',
      value: totals?.viewsReceived,
      detail: 'Public page opens',
      icon: Eye,
    },
    {
      label: 'Versions saved',
      value: totals?.versions,
      detail: totals ? `${formatCount(totals.exports)} exports` : 'Iterations of your work',
      icon: Layers,
    },
  ]

  return (
    <section aria-labelledby="dashboard-stats-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="dashboard-stats-heading"
          className="text-sm font-medium tracking-wide text-[var(--heading-primary)] uppercase"
        >
          Your community
        </h2>
        <div className="flex items-center gap-3 text-xs text-[var(--body-tertiary)]">
          {isError ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 font-medium text-[var(--heading-primary)] underline underline-offset-2"
            >
              <RefreshCw className="size-3.5" aria-hidden="true" />
              Retry stats
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5" aria-live="polite">
              <span
                className={`size-1.5 rounded-full ${isFetching ? 'animate-pulse bg-[var(--interactive-link)]' : 'bg-emerald-500'}`}
                aria-hidden="true"
              />
              {isFetching ? 'Refreshing…' : 'Live · updates every 15s'}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      {totals && (
        <p className="mt-3 text-xs leading-relaxed text-[var(--body-tertiary)]">
          The community has{' '}
          <span className="font-medium text-[var(--body-primary)]">
            {formatCount(totals.communityDesigns)} public{' '}
            {totals.communityDesigns === 1 ? 'palette' : 'palettes'}
          </span>{' '}
          from{' '}
          <span className="font-medium text-[var(--body-primary)]">
            {formatCount(totals.communityDesigners)}{' '}
            {totals.communityDesigners === 1 ? 'designer' : 'designers'}
          </span>
          .
        </p>
      )}
    </section>
  )
}

function ActivityFeed({ stats }: { stats: DashboardStats | undefined }) {
  const activity = stats?.recentActivity ?? []

  const label = (type: string, actorName: string, designName: string | null) => {
    if (type === 'follow') return `${actorName} started following you`
    if (type === 'like') return `${actorName} liked ${designName ?? 'your palette'}`
    return `${actorName} remixed ${designName ?? 'your palette'}`
  }

  const Icon = ({ type }: { type: string }) => {
    if (type === 'follow') return <UserPlus className="size-3.5" aria-hidden="true" />
    if (type === 'like') return <Heart className="size-3.5" aria-hidden="true" />
    return <GitFork className="size-3.5" aria-hidden="true" />
  }

  return (
    <section
      aria-labelledby="dashboard-activity-heading"
      className="rounded-[18px] border border-[var(--divider)] bg-[var(--neutral-white)] p-5"
    >
      <div className="flex items-center gap-2">
        <Activity className="size-4 text-[var(--body-tertiary)]" aria-hidden="true" />
        <h2 id="dashboard-activity-heading" className="text-sm font-medium text-[var(--heading-primary)]">
          Recent activity
        </h2>
      </div>

      {activity.length === 0 ? (
        <p className="mt-4 text-sm leading-relaxed text-[var(--body-primary)]">
          {stats
            ? 'No community activity yet. Share a public palette to start collecting likes, followers, and remixes.'
            : 'Loading activity…'}
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-[var(--divider)]">
          {activity.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--bg-hover)] text-[var(--body-primary)]">
                  <Icon type={item.type} />
                </span>
                <p className="truncate text-sm text-[var(--heading-primary)]">
                  {label(item.type, item.actorName, item.designName)}
                </p>
              </div>
              <span className="shrink-0 text-xs text-[var(--body-tertiary)]">{timeAgo(item.createdAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export function DesignSystemsDashboard() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const resetAuth = useAuthStore((s) => s.reset)

  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [sessionBusy, setSessionBusy] = useState<'single' | 'all' | null>(null)
  const [sessionError, setSessionError] = useState<string | null>(null)
  const [confirmAll, setConfirmAll] = useState(false)

  const query = useQuery({ queryKey: ['design-systems'], queryFn: listDesignSystems, retry: false })

  const statsQuery = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: getDashboardStats,
    retry: false,
    refetchInterval: LIVE_REFRESH_MS,
    refetchOnWindowFocus: true,
  })

  const remove = useMutation({
    mutationFn: deleteDesignSystem,
    onSuccess: () => {
      setConfirmId(null)
      setActionError(null)
      void queryClient.invalidateQueries({ queryKey: ['design-systems'] })
      void queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    },
    onError: (error) => setActionError(designSystemError(error, 'Could not delete this palette.')),
  })

  const firstName = user?.name?.trim().split(/\s+/)[0] ?? ''
  const email = user?.email ?? ''
  const isAdmin = user?.role === 'ADMIN'
  const paletteCount = statsQuery.data?.totals.designs ?? query.data?.length
  const topDesigns = statsQuery.data?.topDesigns ?? []

  const handleSignOut = async (all: boolean) => {
    if (sessionBusy) return
    setSessionBusy(all ? 'all' : 'single')
    setSessionError(null)
    try {
      if (all) await logoutAll()
      else await logout()
    } catch (err) {
      setSessionError(messageOf(err, 'Sign-out could not reach the server.'))
      return
    } finally {
      setSessionBusy(null)
    }
    setConfirmAll(false)
    resetAuth()
    navigate('/login')
  }

  return (
    <div className="w-full px-6 pt-28 pb-16 sm:px-10 md:px-16">
      <Seo title="My design systems · Designers Room" noindex />
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[32px] leading-tight font-medium tracking-[-0.03em] text-[var(--heading-primary)] sm:text-[40px]">
              Welcome back{firstName ? `, ${firstName}` : ''}.
            </h1>
            <p className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-[var(--body-primary)]">
              Your saved palettes, all in one place. Pick up where you left off or start something
              new.
            </p>
          </div>
          <Link to="/craftroom" className="site-cta site-cta--primary gap-2">
            <Plus className="size-4" aria-hidden="true" />
            New palette
          </Link>
        </header>

        {/* Personalized account strip: the signed-in identity plus session controls
            that used to live on the standalone dashboard. */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[var(--divider)] bg-[var(--neutral-white)] px-5 py-4">
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
            <p className="max-w-full truncate text-sm font-medium text-[var(--heading-primary)]">
              {email || 'Signed in'}
            </p>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-accent)] bg-[var(--brand-primary-soft)] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[var(--interactive-link)] uppercase">
                <Shield className="h-3 w-3" aria-hidden="true" />
                Admin
              </span>
            )}
            <span className="text-xs text-[var(--body-tertiary)]">
              {paletteCount !== undefined
                ? `${paletteCount} saved ${paletteCount === 1 ? 'palette' : 'palettes'}`
                : null}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleSignOut(false)}
              disabled={sessionBusy !== null}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--divider)] px-4 py-2 text-sm font-medium text-[var(--heading-primary)] transition-colors hover:border-[var(--neutral-border-strong)] hover:bg-[var(--bg-hover)] disabled:cursor-wait disabled:opacity-60"
            >
              {sessionBusy === 'single' ? (
                <Spinner className="h-4 w-4" />
              ) : (
                <LogOut className="h-4 w-4" aria-hidden="true" />
              )}
              Sign out
            </button>

            {confirmAll ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--brand-primary-wash)] px-3 py-1.5">
                <span className="text-xs text-[var(--interactive-link)]">Sign out everywhere?</span>
                <button
                  type="button"
                  onClick={() => void handleSignOut(true)}
                  disabled={sessionBusy !== null}
                  className="text-xs font-semibold text-[var(--heading-primary)] underline underline-offset-2 hover:text-[var(--interactive-link)] disabled:opacity-60"
                >
                  {sessionBusy === 'all' ? 'Signing out…' : 'Yes'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAll(false)}
                  className="text-xs text-[var(--body-tertiary)] hover:text-[var(--heading-primary)]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmAll(true)}
                disabled={sessionBusy !== null}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--divider)] px-4 py-2 text-sm font-medium text-[var(--heading-primary)] transition-colors hover:border-[var(--neutral-border-strong)] hover:bg-[var(--bg-hover)] disabled:opacity-60"
              >
                <MonitorSmartphone className="h-4 w-4" aria-hidden="true" />
                Sign out everywhere
              </button>
            )}
          </div>
        </div>

        {sessionError && (
          <p role="alert" className="text-sm text-[var(--interactive-link)]">
            {sessionError}
          </p>
        )}

        <StatsOverview
          stats={statsQuery.data}
          isFetching={statsQuery.isFetching}
          isError={statsQuery.isError}
          onRetry={() => void statsQuery.refetch()}
        />

        <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
          <section
            aria-labelledby="dashboard-top-heading"
            className="rounded-[18px] border border-[var(--divider)] bg-[var(--neutral-white)] p-5"
          >
            <h2 id="dashboard-top-heading" className="text-sm font-medium text-[var(--heading-primary)]">
              Your top palettes
            </h2>
            {topDesigns.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--body-primary)]">
                {statsQuery.isPending
                  ? 'Loading your palettes…'
                  : 'Save a palette and share it publicly to see how it performs.'}
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--divider)]">
                {topDesigns.map((design) => {
                  const shared = design.visibility === 'PUBLIC' || design.visibility === 'UNLISTED'
                  return (
                    <li key={design.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <Link
                          to={shared ? `/s/${design.slug}` : `/craftroom?id=${design.id}`}
                          className="flex items-center gap-1.5 truncate text-sm font-medium text-[var(--heading-primary)] hover:text-[var(--interactive-link)]"
                        >
                          {design.name}
                          <ExternalLink className="size-3 shrink-0 opacity-60" aria-hidden="true" />
                        </Link>
                        <p className="mt-0.5 text-xs text-[var(--body-tertiary)]">
                          {design.visibility.toLowerCase()} · updated {new Date(design.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3 text-xs text-[var(--body-tertiary)]">
                        <span className="inline-flex items-center gap-1" title="Views">
                          <Eye className="size-3.5" aria-hidden="true" />
                          {formatCount(design.viewCount)}
                        </span>
                        <span className="inline-flex items-center gap-1" title="Likes">
                          <Heart className="size-3.5" aria-hidden="true" />
                          {formatCount(design.likeCount)}
                        </span>
                        <span className="inline-flex items-center gap-1" title="Remixes">
                          <GitFork className="size-3.5" aria-hidden="true" />
                          {formatCount(design.forkCount)}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <ActivityFeed stats={statsQuery.data} />
        </div>

        {actionError && (
          <p role="alert" className="rounded-xl border border-[var(--border-accent)] bg-[var(--brand-primary-soft)] px-4 py-3 text-sm text-[var(--interactive-link)]">
            {actionError}
          </p>
        )}

        {query.isPending ? (
          <div className="flex items-center gap-2 py-16 text-sm text-[var(--body-tertiary)]"><Spinner /> Loading your palettes…</div>
        ) : query.isError ? (
          <div className="space-y-3 py-10">
            <p role="alert" className="text-sm text-[var(--interactive-link)]">
              {designSystemError(query.error, 'Could not load your design systems.')}
            </p>
            <button type="button" onClick={() => void query.refetch()} className={SUBTLE_BUTTON_CLASS}>Try again</button>
          </div>
        ) : query.data.length === 0 ? (
          <div className="rounded-[20px] border border-[var(--divider)] bg-[var(--neutral-white)] px-6 py-16 text-center">
            <h2 className="text-lg font-medium text-[var(--heading-primary)]">No saved palettes yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--body-primary)]">
              Build a palette in the Craftroom and save it here when you are ready.
            </p>
            <Link to="/craftroom" className={`mt-5 inline-flex ${SUBTLE_BUTTON_CLASS}`}>
              New palette
            </Link>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {query.data.map((system) => {
              const palette = generatePalette(resolveHarmonyConfig(system.config))
              const strip = [
                palette.primary[600],
                palette.secondary[600],
                palette.accent[600],
                palette.neutral[600],
                palette.semantic.success,
              ]
              return (
                <li key={system.id} className="rounded-[20px] border border-[var(--divider)] bg-[var(--neutral-white)] p-5">
                  <div className="flex h-10 overflow-hidden rounded-xl border border-[var(--neutral-border)]" aria-hidden="true">
                    {strip.map((color, index) => (
                      <span key={index} className="flex-1" style={{ backgroundColor: color }} />
                    ))}
                  </div>
                  <h2 className="mt-4 truncate text-base font-medium text-[var(--heading-primary)]">{system.name}</h2>
                  <p className="mt-1 text-xs text-[var(--body-tertiary)]">
                    Updated {new Date(system.updatedAt).toLocaleDateString()} · {system.visibility}
                  </p>

                  {confirmId === system.id ? (
                    <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-accent)] bg-[var(--brand-primary-wash)] px-3 py-2">
                      <span className="text-xs text-[var(--interactive-link)]">Delete this palette?</span>
                      <button
                        type="button"
                        onClick={() => remove.mutate(system.id)}
                        disabled={remove.isPending}
                        className="text-xs font-semibold text-[var(--heading-primary)] underline underline-offset-2 disabled:opacity-50"
                      >
                        {remove.isPending ? 'Deleting…' : 'Delete'}
                      </button>
                      <button type="button" onClick={() => setConfirmId(null)} className="text-xs text-[var(--body-tertiary)] hover:text-[var(--heading-primary)]">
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
