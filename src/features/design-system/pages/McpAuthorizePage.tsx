import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { apiClient } from '@/lib/api'
import { useAuthStore } from '@/store/auth'

export function McpAuthorizePage() {
  const [params] = useSearchParams()
  const status = useAuthStore((state) => state.status)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const requestToken = params.get('request') ?? ''
  const clientName = params.get('client') ?? 'An AI client'
  const scopes = (params.get('scope') ?? 'read').split(' ').filter(Boolean)

  if (!requestToken) return <Navigate to="/" replace />
  if (status === 'restoring') {
    return <main className="grid min-h-screen place-items-center bg-[var(--neutral-background)] p-6 text-[var(--body-tertiary)]">Restoring your Designer’s Room session…</main>
  }
  if (status === 'guest') {
    const returnTo = `${window.location.pathname}${window.location.search}`
    return <Navigate to={`/login?redirect=${encodeURIComponent(returnTo)}`} replace />
  }

  const decide = async (approved: boolean) => {
    setBusy(true)
    setError(null)
    try {
      const { data } = await apiClient.post<{ redirectUrl: string }>('/mcp/oauth/decision', {
        requestToken,
        approved,
      })
      window.location.assign(data.redirectUrl)
    } catch {
      setError('This connection request expired or could not be completed. Start the connection again from your AI client.')
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[var(--neutral-background)] p-6 text-[var(--heading-primary)]">
      <section className="w-full max-w-lg rounded-3xl border border-[var(--neutral-border)] bg-[var(--neutral-white)] p-7 shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--body-tertiary)]">Designer’s Room connection</p>
        <h1 className="mt-3 text-2xl font-semibold">Allow {clientName} to connect?</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--body-primary)]">
          The AI client will access your color systems using your account and the permissions below.
        </p>
        <ul className="mt-5 space-y-2 rounded-2xl bg-[var(--neutral-surface-secondary)] p-4 text-sm">
          {scopes.includes('read') ? <li>Read palettes, tokens, and exports</li> : null}
          {scopes.includes('write') ? <li>Create, update, delete, and fork palettes</li> : null}
        </ul>
        {error ? <p role="alert" className="mt-4 text-sm text-red-500">{error}</p> : null}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => void decide(false)} disabled={busy} className="rounded-xl border border-[var(--neutral-border)] px-4 py-2 text-sm disabled:opacity-50">
            Deny
          </button>
          <button type="button" onClick={() => void decide(true)} disabled={busy} className="rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {busy ? 'Connecting…' : 'Allow access'}
          </button>
        </div>
        <p className="mt-5 text-xs text-[var(--body-tertiary)]">You can disconnect this integration from the AI client’s connector settings.</p>
      </section>
    </main>
  )
}
