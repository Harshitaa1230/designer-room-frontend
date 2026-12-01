import { apiClient } from '@/lib/api'
import type { UserProfile } from '@/store/auth'

export async function getMe(): Promise<UserProfile> {
  const { data } = await apiClient.get<UserProfile>('/users/me')
  return data
}

export async function updateMe(payload: { name: string }): Promise<UserProfile> {
  const { data } = await apiClient.patch<UserProfile>('/users/me', payload)
  return data
}
