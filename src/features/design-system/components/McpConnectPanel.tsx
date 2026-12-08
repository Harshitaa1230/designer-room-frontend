import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Code2, Copy, KeyRound, LogIn, Paintbrush2, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'
import {
  formatMcpDate,
  scopeLabel,
  useMcpTokens,
} from '@/features/design-system/state/useMcpTokens'
import type { McpScope } from '@/features/design-system/api/mcp'
import type { DesignSystem } from '@/features/design-system/api/designSystems'
import { buildDesignHandoff, buildDeveloperHandoff } from '@/features/design-system/utils/mcpHandoff'

interface McpHandoffContext {
  ensureSaved: () => Promise<DesignSystem | null>
}

interface McpConnectPanelProps {
  className?: string
  compact?: boolean
  showHeading?: boolean
  labelledBy?: string
  title?: string
  handoff?: McpHandoffContext
}

const LIFETIMES = [30, 90, 365]

export function McpConnectPanel({
  className,
  compact = false,
  showHeading = true,
  labelledBy,
  title = 'MCP for IDEs and agents',
  handoff,
}: McpConnectPanelProps) {
  const autoHeadingId = useId()
  const headingId = labelledBy ?? autoHeadingId
  const {
    authStatus,
    endpoint,
    tokens,
    activeTokens,
    tokensQuery,
    oauthGrantsQuery,
    revokeGrantMutation,
    name,
    setName,
    scopes,
    toggleScope,
    expiresInDays,
    setExpiresInDays,
    created,
    error,
    canCreate,
    submitToken,
    createMutation,
    confirmRevokeId,
    setConfirmRevokeId,
    revokeMutation,
    copiedKey,
    copy,
    remote,
    stdio,
  } = useMcpTokens()
  const [handoffBusy, setHandoffBusy] = useState<'developer' | 'design' | null>(null)

  const copyHandoff = async (kind: 'developer' | 'design') => {
    if (!handoff || authStatus !== 'authed' || handoffBusy) return
    setHandoffBusy(kind)
    try {
      const palette = await handoff.ensureSaved()
      if (!palette) return
      const prompt = kind === 'developer'
        ? buildDeveloperHandoff(endpoint, palette)
        : buildDesignHandoff(endpoint, palette)
      await copy(`handoff-${kind}`, prompt)
    } finally {
      setHandoffBusy(null)
    }
  }

  return (
    <section
      className={cn('mcp-panel', compact && 'mcp-panel--compact', className)}
      aria-labelledby={showHeading ? headingId : undefined}
    >
      {showHeading ? (
        <div className="mcp-panel__head">
          <h3 id={headingId} className="mcp-panel__heading">
            <KeyRound className="size-4" aria-hidden="true" />
            {title}
          </h3>
          {authStatus === 'authed' ? (
            <span className="mcp-panel__badge">{activeTokens.length} active</span>
          ) : null}
        </div>
      ) : null}

      <p className="mcp-panel__desc">
        Connect a remote MCP client with OAuth and approve access in Designer’s Room. The client
        receives scoped access without you copying a personal token.
      </p>

      <div className="mcp-panel__endpoint">
        <code>{endpoint}</code>
        <button
          type="button"
          onClick={() => void copy('endpoint', endpoint)}
          className="mcp-panel__icon-button"
          aria-label="Copy MCP endpoint"
          title={copiedKey === 'endpoint' ? 'Copied' : 'Copy endpoint'}
        >
          {copiedKey === 'endpoint' ? (
            <Check className="size-3.5" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      <p className="mcp-panel__hint">
        In Claude or ChatGPT, add this remote server URL and choose OAuth when prompted. Sign in
        here and approve the requested palette permissions. Personal access tokens remain available
        below for clients that do not support OAuth.
      </p>

      {handoff ? (
        <div className="mcp-panel__card">
          <h4 className="mcp-panel__config-title">One-click palette handoff</h4>
          <p className="mcp-panel__hint">
            Copies the MCP URL and a tailored prompt for this saved palette. Developer handoff
            also needs the AI agent to have access to the project workspace.
          </p>
          <div className="mcp-panel__handoffs">
            <button
              type="button"
              onClick={() => void copyHandoff('developer')}
              disabled={authStatus !== 'authed' || handoffBusy !== null}
              className="mcp-panel__handoff-button"
            >
              {copiedKey === 'handoff-developer' ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : (
                <Code2 className="size-3.5" aria-hidden="true" />
              )}
              {handoffBusy === 'developer'
                ? 'Preparing…'
                : copiedKey === 'handoff-developer'
                  ? 'Developer handoff copied'
                  : 'Developer handoff'}
            </button>
            <button
              type="button"
              onClick={() => void copyHandoff('design')}
              disabled={authStatus !== 'authed' || handoffBusy !== null}
              className="mcp-panel__handoff-button"
            >
              {copiedKey === 'handoff-design' ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : (
                <Paintbrush2 className="size-3.5" aria-hidden="true" />
              )}
              {handoffBusy === 'design'
                ? 'Preparing…'
                : copiedKey === 'handoff-design'
                  ? 'Design handoff copied'
                  : 'Design handoff'}
            </button>
          </div>
          {authStatus !== 'authed' ? (
            <p className="mcp-panel__hint">Sign in to save this palette and create a handoff.</p>
          ) : null}
        </div>
      ) : null}

      {authStatus === 'restoring' ? (
        <p className="mcp-panel__hint">Checking your session…</p>
      ) : authStatus === 'guest' ? (
        <div className="mcp-panel__card">
          <p className="mcp-panel__desc">
            Sign in to create a scoped MCP token. Tokens are tied to your palettes and can be
            revoked without signing out.
          </p>
          <Link
            to={`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`}
            className={`${SUBTLE_BUTTON_CLASS} inline-flex items-center gap-2`}
          >
            <LogIn className="size-3.5" aria-hidden="true" />
            Sign in
          </Link>
        </div>
      ) : (
        <>
          <div className="mcp-panel__card">
            <div className="mcp-panel__form">
              <label className="mcp-panel__field">
                Token name
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={60}
                  placeholder="Claude Desktop"
                  className="mcp-panel__input"
                />
              </label>
              <label className="mcp-panel__field">
                Lifetime
                <select
                  value={expiresInDays}
                  onChange={(event) => setExpiresInDays(Number(event.target.value))}
                  className="mcp-panel__select"
                >
                  {LIFETIMES.map((days) => (
                    <option key={days} value={days}>
                      {days} days
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <fieldset className="mcp-panel__fieldset">
              <legend>Permissions</legend>
              <div className="mcp-panel__scopes">
                {(['read', 'write'] as McpScope[]).map((scope) => (
                  <label key={scope} className="mcp-panel__scope">
                    <input
                      type="checkbox"
                      checked={scopes.includes(scope)}
                      onChange={() => toggleScope(scope)}
                    />
                    {scope === 'read' ? 'Read palettes and tokens' : 'Create and edit palettes'}
                  </label>
                ))}
              </div>
              {scopes.length === 0 ? (
                <p className="mcp-panel__error">Select at least one permission.</p>
              ) : null}
            </fieldset>

            {error ? (
              <p role="alert" className="mcp-panel__error">
                {error}
              </p>
            ) : null}

            <button
              type="button"
              onClick={submitToken}
              disabled={!canCreate}
              className={`${SUBTLE_BUTTON_CLASS} inline-flex items-center justify-center gap-2`}
            >
              <KeyRound className="size-3.5" aria-hidden="true" />
              {createMutation.isPending ? 'Creating…' : 'Create token'}
            </button>
          </div>

          {created ? (
            <div className="mcp-panel__notice">
              <div className="mcp-panel__head">
                <div className="mcp-panel__notice-copy">
                  <p className="mcp-panel__notice-title">Copy this token now</p>
                  <p className="mcp-panel__hint">
                    It is shown once and cannot be recovered. Store it in your AI client's secret or
                    configuration.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void copy('token', created.token)}
                  className={`${SUBTLE_BUTTON_CLASS} inline-flex items-center gap-2`}
                >
                  {copiedKey === 'token' ? (
                    <Check className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                  {copiedKey === 'token' ? 'Copied' : 'Copy token'}
                </button>
              </div>
              <code className="mcp-panel__token">{created.token}</code>

              <details className="mcp-panel__details">
                <summary>Show client configuration</summary>
                <div className="mcp-panel__configs">
                  <div className="mcp-panel__config">
                    <div className="mcp-panel__head">
                      <p className="mcp-panel__config-title">Native remote MCP</p>
                      <button
                        type="button"
                        onClick={() => void copy('remote-config', remote)}
                        className="mcp-panel__icon-button"
                        aria-label="Copy remote MCP client configuration"
                      >
                        {copiedKey === 'remote-config' ? (
                          <Check className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="size-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <pre className="mcp-panel__pre">{remote}</pre>
                  </div>
                  <div className="mcp-panel__config">
                    <div className="mcp-panel__head">
                      <p className="mcp-panel__config-title">
                        Stdio bridge (Claude Desktop and similar)
                      </p>
                      <button
                        type="button"
                        onClick={() => void copy('stdio-config', stdio)}
                        className="mcp-panel__icon-button"
                        aria-label="Copy stdio MCP client configuration"
                      >
                        {copiedKey === 'stdio-config' ? (
                          <Check className="size-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="size-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <pre className="mcp-panel__pre">{stdio}</pre>
                  </div>
                </div>
              </details>
            </div>
          ) : null}

          <div className="mcp-panel__list">
            <h4 className="mcp-panel__config-title">Connected AI clients</h4>
            {oauthGrantsQuery.isLoading ? (
              <p className="mcp-panel__hint">Loading connections…</p>
            ) : oauthGrantsQuery.isError ? (
              <p className="mcp-panel__error">Could not load OAuth connections.</p>
            ) : (oauthGrantsQuery.data ?? []).filter((grant) => !grant.revokedAt).length === 0 ? (
              <p className="mcp-panel__hint">No OAuth clients are connected yet.</p>
            ) : (
              <ul className="mcp-panel__tokens">
                {(oauthGrantsQuery.data ?? []).filter((grant) => !grant.revokedAt).map((grant) => (
                  <li key={grant.id} className="mcp-panel__token-row">
                    <div className="mcp-panel__token-copy">
                      <p className="mcp-panel__token-name">{grant.clientName}</p>
                      <p className="mcp-panel__token-meta">
                        {scopeLabel(grant.scopes)} · Connected {formatMcpDate(grant.createdAt)}
                        {grant.lastUsedAt ? ` · Used ${formatMcpDate(grant.lastUsedAt)}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Disconnect ${grant.clientName} from Designer’s Room?`)) {
                          revokeGrantMutation.mutate(grant.id)
                        }
                      }}
                      disabled={revokeGrantMutation.isPending}
                      className="mcp-panel__revoke"
                    >
                      Revoke access
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mcp-panel__list">
            <h4 className="mcp-panel__config-title">Your tokens</h4>
            {tokensQuery.isLoading ? (
              <p className="mcp-panel__hint">Loading tokens…</p>
            ) : tokensQuery.isError ? (
              <p className="mcp-panel__error">Could not load MCP tokens.</p>
            ) : tokens.length === 0 ? (
              <p className="mcp-panel__hint">
                No tokens yet. Create one above to connect your first AI client.
              </p>
            ) : (
              <ul className="mcp-panel__tokens">
                {tokens.map((token) => (
                  <li key={token.id} className="mcp-panel__token-row">
                    <div className="mcp-panel__token-copy">
                      <p className="mcp-panel__token-name">
                        {token.name}
                        {token.revokedAt ? (
                          <span className="mcp-panel__revoked">Revoked</span>
                        ) : null}
                      </p>
                      <p className="mcp-panel__token-meta">
                        <code>{token.tokenPrefix}…</code> · {scopeLabel(token.scopes)} ·{' '}
                        {token.revokedAt
                          ? 'Revoked'
                          : token.expiresAt
                            ? `Expires ${formatMcpDate(token.expiresAt)}`
                            : 'No expiry'}
                        {token.lastUsedAt ? ` · Used ${formatMcpDate(token.lastUsedAt)}` : ''}
                      </p>
                    </div>
                    {!token.revokedAt ? (
                      confirmRevokeId === token.id ? (
                        <div className="mcp-panel__revoke-actions">
                          <button
                            type="button"
                            onClick={() => revokeMutation.mutate(token.id)}
                            disabled={revokeMutation.isPending}
                            className="mcp-panel__revoke mcp-panel__revoke--confirm"
                          >
                            {revokeMutation.isPending ? 'Revoking…' : 'Confirm revoke'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRevokeId(null)}
                            className="mcp-panel__revoke"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmRevokeId(token.id)}
                          className="mcp-panel__revoke"
                        >
                          <Trash2 className="size-3" aria-hidden="true" />
                          Revoke
                        </button>
                      )
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  )
}
