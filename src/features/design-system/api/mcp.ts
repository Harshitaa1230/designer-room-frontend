import { apiClient } from '@/lib/api'

export type McpScope = 'read' | 'write'

export interface McpTokenSummary {
  id: string
  name: string
  scopes: McpScope[]
  tokenPrefix: string
  lastUsedAt: string | null
  expiresAt: string | null
  revokedAt: string | null
  createdAt: string
}

export interface McpOAuthGrantSummary {
  id: string
  clientName: string
  scopes: McpScope[]
  createdAt: string
  lastUsedAt: string | null
  revokedAt: string | null
  accessExpiresAt: string
}

export interface CreatedMcpToken extends McpTokenSummary {
  token: string
  warning: string
}

export interface CreateMcpTokenInput {
  name: string
  scopes?: McpScope[]
  expiresInDays?: number
}

export async function listMcpTokens(): Promise<McpTokenSummary[]> {
  const { data } = await apiClient.get<McpTokenSummary[]>('/mcp/tokens')
  return data
}

export async function createMcpToken(input: CreateMcpTokenInput): Promise<CreatedMcpToken> {
  const { data } = await apiClient.post<CreatedMcpToken>('/mcp/tokens', input)
  return data
}

export async function revokeMcpToken(id: string): Promise<void> {
  await apiClient.delete(`/mcp/tokens/${encodeURIComponent(id)}`)
}

export async function listMcpOAuthGrants(): Promise<McpOAuthGrantSummary[]> {
  const { data } = await apiClient.get<McpOAuthGrantSummary[]>('/mcp/oauth/grants')
  return data
}

export async function revokeMcpOAuthGrant(id: string): Promise<void> {
  await apiClient.post(`/mcp/oauth/grants/${encodeURIComponent(id)}/revoke`)
}
