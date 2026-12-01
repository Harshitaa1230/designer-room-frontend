import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { LogOut, MonitorSmartphone, Pencil, Save, Shield, X } from 'lucide-react'
import { logout, logoutAll, messageOf } from '@/lib/api'
import { getMe, updateMe } from '@/lib/endpoints'
import { useAuthStore } from '@/store/auth'
import { Spinner } from '@/components/LoadingState'

function Card({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <section
      className={`rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-7 ${className}`}
    >
      {children}
    </section>
  )
}

export function DashboardPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const setStoreUser = useAuthStore((s) => s.setUser)
  const resetAuth = useAuthStore((s) => s.reset)

  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState(user?.name ?? '')
  const [sessionBusy, setSessionBusy] = useState<'single' | 'all' | null>(null)
  const [sessionError, setSessionError] = useState<string | null>(null)
  const [confirmAll, setConfirmAll] = useState(false)

  const meQuery = useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    initialData: user ?? undefined,
  })

  const nameMutation = useMutation({
    mutationFn: (name: string) => updateMe({ name }),
    onSuccess: (updated) => {
      setStoreUser(updated)
      setEditingName(false)
      queryClient.setQueryData(['me'], updated)
    },
  })

  const handleLogout = async (all: boolean) => {
    if (sessionBusy) return
    setSessionBusy(all ? 'all' : 'single')
    setSessionError(null)
    try {
      if (all) await logoutAll()
      else await logout()
    } catch (err) {
      // A failed call must not trap the user in a broken session locally.
      setSessionError(messageOf(err, 'Sign-out could not reach the server.'))
    } finally {
      setSessionBusy(null)
      setConfirmAll(false)
      resetAuth()
      navigate('/login')
    }
  }

  const displayName = meQuery.data?.name ?? user?.name ?? ''
  const isEmailShown = meQuery.data?.email ?? user?.email ?? ''
  const role = meQuery.data?.role ?? user?.role ?? 'USER'

  return (
    <div className="w-full px-6 pt-28 pb-16 sm:px-10 md:px-16">
      <div className="mx-auto flex max-w-5xl flex-col gap-5">
        {/* Greeting */}
        <header className="flex flex-col gap-2">
          <h1 className="text-[32px] leading-tight font-medium tracking-[-0.03em] text-[var(--text-primary)] sm:text-[40px]">
            Welcome back{displayName ? `, ${displayName.split(' ')[0]}` : ''}.
          </h1>
          <p className="max-w-[52ch] text-[15px] leading-relaxed text-[var(--text-body)]">
            Your room is ready — settle in and make it yours.
          </p>
        </header>

        <Link
          to="/design-systems"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[var(--border-card)] bg-[var(--bg-card)] px-6 py-5 transition-colors hover:border-[var(--border-accent)] hover:bg-[var(--bg-card-hover)]"
        >
          <span>
            <span className="block text-base font-medium text-[var(--text-primary)]">My design systems</span>
            <span className="mt-1 block text-sm text-[var(--text-body)]">
              Open, share, and export the color palettes you have saved.
            </span>
          </span>
          <span className="text-sm font-medium text-[var(--accent-text)]">Open →</span>
        </Link>

        <div className="grid gap-5 lg:grid-cols-5">
          {/* Profile */}
          <Card className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-medium text-[var(--text-primary)]">Profile</h2>
              {role === 'ADMIN' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-accent)] bg-[var(--accent-soft)] px-2.5 py-1 text-[10px] font-semibold tracking-wider text-[var(--accent-text)] uppercase">
                  <Shield className="h-3 w-3" aria-hidden="true" />
                  Admin
                </span>
              )}
            </div>

            {meQuery.isError ? (
              <div className="space-y-3">
                <p className="text-sm text-[var(--accent-text)]">{messageOf(meQuery.error, 'Could not load your profile.')}</p>
                <button
                  type="button"
                  onClick={() => void meQuery.refetch()}
                  className="rounded-full border border-[var(--border-subtle)] px-4 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]"
                >
                  Try again
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] tracking-wide text-[var(--text-muted)] uppercase">Name</p>
                  {editingName ? (
                    <form
                      className="mt-1.5 flex items-center gap-2"
                      onSubmit={(e: FormEvent) => {
                        e.preventDefault()
                        const next = nameDraft.trim()
                        if (next) nameMutation.mutate(next)
                      }}
                    >
                      <input
                        autoFocus
                        value={nameDraft}
                        onChange={(e) => setNameDraft(e.target.value)}
                        maxLength={100}
                        className="min-w-0 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-text)] focus:ring-1 focus:ring-[var(--accent-text)] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={nameMutation.isPending || !nameDraft.trim() || nameDraft.trim() === displayName}
                        aria-label="Save name"
                        className="flex size-9 items-center justify-center rounded-lg border border-[var(--border-accent)] text-[var(--accent-text)] transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-40"
                      >
                        {nameMutation.isPending ? <Spinner className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        aria-label="Cancel editing"
                        onClick={() => {
                          setNameDraft(displayName)
                          setEditingName(false)
                          nameMutation.reset()
                        }}
                        className="flex size-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </form>
                  ) : (
                    <div className="mt-1 flex items-center gap-2">
                      <p className="text-[15px] text-[var(--text-primary)]">{displayName || '—'}</p>
                      <button
                        type="button"
                        aria-label="Edit name"
                        onClick={() => {
                          setNameDraft(displayName)
                          setEditingName(true)
                        }}
                        className="text-[var(--text-muted)] transition-colors hover:text-[var(--accent-text)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                  {nameMutation.isError && (
                    <p className="mt-1.5 text-xs text-[var(--accent-text)]">{messageOf(nameMutation.error, 'Could not save your name.')}</p>
                  )}
                </div>

                <div>
                  <p className="text-[11px] tracking-wide text-[var(--text-muted)] uppercase">Email</p>
                  <p className="mt-1 text-[15px] break-all text-[var(--text-primary)]">{isEmailShown}</p>
                </div>

              </div>
            )}
          </Card>

          {/* Session */}
          <Card className="lg:col-span-3">
            <h2 className="mb-4 text-base font-medium text-[var(--text-primary)]">Session</h2>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-[40ch] text-sm text-[var(--text-body)]">
                  Signed in with Google. Sign out on this device, or everywhere you are logged in.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void handleLogout(false)}
                  disabled={sessionBusy !== null}
                  className="btn-3d inline-flex items-center gap-2 px-5 py-2.5 text-sm disabled:cursor-wait disabled:opacity-70"
                >
                  {sessionBusy === 'single' ? <Spinner /> : <LogOut className="h-4 w-4" aria-hidden="true" />}
                  Sign out
                </button>

                {confirmAll ? (
                  <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-accent)] bg-[var(--accent-wash)] px-3 py-1.5">
                    <span className="text-xs text-[var(--accent-text)]">Sign out everywhere?</span>
                    <button
                      type="button"
                      onClick={() => void handleLogout(true)}
                      disabled={sessionBusy !== null}
                      className="text-xs font-semibold text-[var(--text-primary)] underline underline-offset-2 hover:text-[var(--accent-text)] disabled:opacity-60"
                    >
                      {sessionBusy === 'all' ? 'Signing out…' : 'Yes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmAll(false)}
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmAll(true)}
                    disabled={sessionBusy !== null}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] disabled:opacity-60"
                  >
                    <MonitorSmartphone className="h-4 w-4" aria-hidden="true" />
                    Sign out everywhere
                  </button>
                )}
              </div>

              {sessionError && (
                <p role="alert" className="text-xs text-[var(--accent-text)]">
                  {sessionError}
                </p>
              )}
            </div>
          </Card>
        </div>

      </div>
    </div>
  )
}
