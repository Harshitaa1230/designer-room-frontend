import { apiClient } from '@/lib/api'

export async function fetchPalette(): Promise<string | null> {
  const { data } = await apiClient.get<{ primary: string | null }>('/color-studio/palette')
  return data.primary
}

export async function savePalette(primary: string): Promise<void> {
  await apiClient.patch('/color-studio/palette', { primary })
}
