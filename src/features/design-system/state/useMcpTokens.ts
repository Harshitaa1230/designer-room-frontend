import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { API_BASE_URL, messageOf } from '@/lib/api'
import {
  createMcpToken,
  listMcpOAuthGrants,
  listMcpTokens,
  revokeMcpOAuthGrant,
  revokeMcpToken,
  type CreatedMcpToken,
  type McpScope,
} from '@/features/design-system/api/mcp'
import { useAuthStore } from '@/store/auth'

export const MCP_TOKENS_QUERY_KEY = ['mcp-tokens'] as const

export function getMcpEndpoint(): string {
  const path = `${API_BASE_URL.replace(/\/+$/, '')}/mcp`
  return path.startsWith('/') ? `${window.location.origin}${path}` : path
}

export function remoteConfig(token: string): string {
  return JSON.stringify(
    {
      mcpServers: {
        'designers-room': {
          url: getMcpEndpoint(),
          headers: { Authorization: `Bearer ${token}` },
        },
      },
    },
    null,
    2,
  )
}

export function stdioConfig(token: string): string {
  return JSON.stringify(
    {
      mcpServers: {
        'designers-room': {
          command: 'npx',
          args: [
            '-y',
            'mcp-remote',
            getMcpEndpoint(),
            '--header',
            `Authorization: Bearer ${token}`,
          ],
        },
      },
    },
    null,
    2,
  )
}

export function formatMcpDate(value: string | null): string {
  if (!value) return 'No expiry'
  return new Date(value).toLocaleDateString(undefined, { dateStyle: 'medium' })
}

export function scopeLabel(scopes: McpScope[]): string {
  if (scopes.includes('read') && scopes.includes('write')) return 'Read & write'
  if (scopes.includes('write')) return 'Write only'
  return 'Read only'
}

export function useMcpTokens(enabled = true) {
  const authStatus = useAuthStore((state) => state.status)
  const queryClient = useQueryClient()
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [name, setName] = useState('My AI client')
  const [scopes, setScopes] = useState<McpScope[]>(['read', 'write'])
  const [expiresInDays, setExpiresInDays] = useState(90)
  const [created, setCreated] = useState<CreatedMcpToken | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmRevokeId, setConfirmRevokeId] = useState<string | null>(null)

  const tokensQuery = useQuery({
    queryKey: MCP_TOKENS_QUERY_KEY,
    queryFn: listMcpTokens,
    enabled: enabled && authStatus === 'authed',
    retry: false,
  })

  const oauthGrantsQuery = useQuery({
    queryKey: [...MCP_TOKENS_QUERY_KEY, 'oauth-grants'],
    queryFn: listMcpOAuthGrants,
    enabled: enabled && authStatus === 'authed',
    retry: false,
  })

  const createMutation = useMutation({
    mutationFn: createMcpToken,
    onSuccess: (token) => {
      setCreated(token)
      setError(null)
      void queryClient.invalidateQueries({ queryKey: MCP_TOKENS_QUERY_KEY })
    },
    onError: (mutationError) => {
      setError(messageOf(mutationError, 'Could not create an MCP token.'))
    },
  })

  const revokeMutation = useMutation({
    mutationFn: revokeMcpToken,
    onSuccess: () => {
      setConfirmRevokeId(null)
      setError(null)
      void queryClient.invalidateQueries({ queryKey: MCP_TOKENS_QUERY_KEY })
    },
    onError: (mutationError) => {
      setError(messageOf(mutationError, 'Could not revoke this token.'))
    },
  })

  const revokeGrantMutation = useMutation({
    mutationFn: revokeMcpOAuthGrant,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...MCP_TOKENS_QUERY_KEY, 'oauth-grants'] })
    },
    onError: (mutationError) => {
      setError(messageOf(mutationError, 'Could not revoke this OAuth connection.'))
    },
  })

  const tokens = tokensQuery.data ?? []
  const activeTokens = tokens.filter((token) => !token.revokedAt)
  const canCreate = name.trim().length > 0 && scopes.length > 0 && !createMutation.isPending

  const copy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey((current) => (current === key ? null : current)), 1600)
    } catch {
      setCopiedKey(null)
      setError('Clipboard access is unavailable. Select the text and copy it manually.')
    }
  }

  const toggleScope = (scope: McpScope) => {
    setScopes((current) =>
      current.includes(scope) ? current.filter((item) => item !== scope) : [...current, scope],
    )
  }

  const submitToken = () => {
    if (!canCreate) return
    setError(null)
    createMutation.mutate({ name: name.trim(), scopes, expiresInDays })
  }

  return {
    authStatus,
    endpoint: getMcpEndpoint(),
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
    setError,
    canCreate,
    submitToken,
    createMutation,
    confirmRevokeId,
    setConfirmRevokeId,
    revokeMutation,
    copiedKey,
    copy,
    remote: created ? remoteConfig(created.token) : '',
    stdio: created ? stdioConfig(created.token) : '',
  }
}
