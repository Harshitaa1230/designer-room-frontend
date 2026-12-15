import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/features/design-system/api/mcp', () => ({
  listMcpOAuthGrants: vi.fn().mockResolvedValue([]),
  revokeMcpOAuthGrant: vi.fn(),
  listMcpTokens: vi.fn(),
  createMcpToken: vi.fn(),
  revokeMcpToken: vi.fn(),
}))

import {
  createMcpToken,
  listMcpTokens,
  type CreatedMcpToken,
} from '@/features/design-system/api/mcp'
import { McpConnectPanel } from './McpConnectPanel'
import { useAuthStore } from '@/store/auth'

const createdToken: CreatedMcpToken = {
  id: 'token-1',
  name: 'My AI client',
  scopes: ['read', 'write'],
  tokenPrefix: 'drm_abcdefgh',
  token: 'drm_raw_token',
  warning: 'Copy this token now.',
  lastUsedAt: null,
  expiresAt: null,
  revokedAt: null,
  createdAt: new Date().toISOString(),
}

function renderPanel() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <McpConnectPanel />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('McpConnectPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({ status: 'guest', accessToken: null, user: null })
  })

  afterEach(() => {
    useAuthStore.setState({ status: 'restoring', accessToken: null, user: null })
  })

  it('shows the endpoint and a sign-in prompt for guests', () => {
    renderPanel()

    expect(screen.getByRole('heading', { name: /MCP for IDEs and agents/i })).toBeInTheDocument()
    expect(screen.getByText((content) => content.endsWith('/mcp'))).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Sign in/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Create token/i })).not.toBeInTheDocument()
    expect(listMcpTokens).not.toHaveBeenCalled()
  })

  it('lets a signed-in user create a scoped token', async () => {
    useAuthStore.setState({ status: 'authed', accessToken: 'session-token', user: null })
    vi.mocked(listMcpTokens).mockResolvedValue([])
    vi.mocked(createMcpToken).mockResolvedValue(createdToken)

    renderPanel()

    expect(await screen.findByText(/No tokens yet/i)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Token name'), {
      target: { value: 'My AI client' },
    })

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Create token/i }))
    })

    expect(await screen.findByText(createdToken.token)).toBeInTheDocument()
    const [input] = vi.mocked(createMcpToken).mock.calls[0]
    expect(input).toEqual({
      name: 'My AI client',
      scopes: ['read', 'write'],
      expiresInDays: 90,
    })
  })
})
