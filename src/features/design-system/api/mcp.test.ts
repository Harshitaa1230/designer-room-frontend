import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/api', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}))

import { apiClient } from '@/lib/api'
import { createMcpToken, listMcpTokens, revokeMcpToken } from '@/features/design-system/api/mcp'

describe('MCP token API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('lists tokens from the token endpoint', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [] })

    await expect(listMcpTokens()).resolves.toEqual([])
    expect(apiClient.get).toHaveBeenCalledWith('/mcp/tokens')
  })

  it('creates a token with the requested scopes', async () => {
    const created = {
      id: 'token-1',
      name: 'Claude Desktop',
      scopes: ['read', 'write'],
      tokenPrefix: 'drm_abcdefgh',
      token: 'drm_raw',
      warning: 'Copy this token now.',
      lastUsedAt: null,
      expiresAt: null,
      revokedAt: null,
      createdAt: new Date().toISOString(),
    }
    vi.mocked(apiClient.post).mockResolvedValue({ data: created })

    await expect(
      createMcpToken({ name: 'Claude Desktop', scopes: ['read', 'write'], expiresInDays: 30 }),
    ).resolves.toEqual(created)
    expect(apiClient.post).toHaveBeenCalledWith('/mcp/tokens', {
      name: 'Claude Desktop',
      scopes: ['read', 'write'],
      expiresInDays: 30,
    })
  })

  it('revokes a token by encoded id', async () => {
    vi.mocked(apiClient.delete).mockResolvedValue({ data: undefined })

    await revokeMcpToken('token/1')

    expect(apiClient.delete).toHaveBeenCalledWith('/mcp/tokens/token%2F1')
  })
})
