import { apiClient } from '@/lib/api'

export interface DashboardTotals {
  designs: number
  published: number
  drafts: number
  versions: number
  followers: number
  following: number
  peopleUsing: number
  forksReceived: number
  likesReceived: number
  viewsReceived: number
  exports: number
  communityDesigns: number
  communityDesigners: number
}

export interface DashboardTopDesign {
  id: string
  name: string
  slug: string
  visibility: string
  viewCount: number
  likeCount: number
  forkCount: number
  updatedAt: string
}

export type DashboardActivityType = 'follow' | 'like' | 'fork'

export interface DashboardActivity {
  id: string
  type: DashboardActivityType
  actorName: string
  designName: string | null
  createdAt: string
}

export interface DashboardStats {
  generatedAt: string
  totals: DashboardTotals
  topDesigns: DashboardTopDesign[]
  recentActivity: DashboardActivity[]
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data } = await apiClient.get<DashboardStats>('/users/me/stats')
  return data
}
