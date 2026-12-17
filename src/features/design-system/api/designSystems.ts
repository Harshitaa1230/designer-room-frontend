import { apiClient, messageOf, statusOf } from '@/lib/api'
import type { PaletteConfig, Visibility } from '@dr/color-engine'

export interface DesignSystem {
  id: string
  name: string
  config: PaletteConfig
  visibility: Visibility
  slug: string
  forkedFromId: string | null
  viewCount?: number
  author?: { id: string; name: string }
  createdAt: string
  updatedAt: string
}

export interface DesignSystemEngagement {
  liked: boolean
  likeCount: number
  following: boolean
  followerCount: number
  viewCount: number
}

export type ReviewStatus = 'DRAFT' | 'IN_REVIEW' | 'APPROVED' | 'CHANGES_REQUESTED'

export interface DesignSystemVersion {
  id: string
  systemId: string
  versionNo: number
  name: string
  reviewStatus: ReviewStatus
  config: PaletteConfig
  createdAt: string
}

export interface DesignSystemReviewComment {
  id: string
  body: string
  createdAt: string
  author: { id: string; name: string }
}

export interface DesignSystemPreset {
  id: string
  name: string
  config: PaletteConfig
  tags: string[]
}

export type ExportFormat = 'css' | 'tailwind-v4' | 'dtcg' | 'figma' | 'png' | 'pdf'

export interface ExportResult {
  format: ExportFormat
  filename: string
  content: string | Blob
}

export const EXPORT_FORMATS: ExportFormat[] = ['css', 'tailwind-v4', 'dtcg', 'figma', 'png', 'pdf']

export const EXPORT_LABELS: Record<ExportFormat, string> = {
  css: 'CSS variables',
  'tailwind-v4': 'Tailwind v4',
  dtcg: 'DTCG JSON',
  figma: 'Figma variables JSON',
  png: 'PNG',
  pdf: 'PDF',
}

const configUpdateQueues = new Map<string, Promise<void>>()

function engineVersionFromExtensions(config: PaletteConfig): 1 | 2 | null {
  const candidate = config.extensions?.colorEngineVersion
  return candidate === 1 || candidate === 2 ? candidate : null
}

/** The backend config validator allows extensions but no top-level engineVersion. */
export function toBackendConfig(config: PaletteConfig): PaletteConfig {
  if (config.engineVersion === undefined && config.extensions === undefined) return config
  const { engineVersion, extensions, ...rest } = config
  const version = engineVersion ?? engineVersionFromExtensions(config)
  if (version === null) return { ...rest, extensions }
  return { ...rest, extensions: { ...(extensions ?? {}), colorEngineVersion: version } }
}

export function fromBackendConfig(config: PaletteConfig): PaletteConfig {
  const version = engineVersionFromExtensions(config)
  if (version === null) return config
  return { ...config, engineVersion: version }
}

function mapSystem(system: DesignSystem): DesignSystem {
  if (!system?.config) return system
  return { ...system, config: fromBackendConfig(system.config) }
}

function mapPreset(preset: DesignSystemPreset): DesignSystemPreset {
  if (!preset?.config) return preset
  return { ...preset, config: fromBackendConfig(preset.config) }
}

export async function listPresets(): Promise<DesignSystemPreset[]> {
  const { data } = await apiClient.get<DesignSystemPreset[]>('/presets')
  return data.map(mapPreset)
}

export async function listDesignSystems(): Promise<DesignSystem[]> {
  const { data } = await apiClient.get<DesignSystem[] | { items: DesignSystem[] }>('/design-systems')
  const items = Array.isArray(data) ? data : data.items
  return items.map(mapSystem)
}

export async function getDesignSystem(id: string): Promise<DesignSystem> {
  const { data } = await apiClient.get<DesignSystem>(`/design-systems/${id}`)
  return mapSystem(data)
}

export async function getPublicSystem(slug: string): Promise<DesignSystem> {
  const { data } = await apiClient.get<DesignSystem>(`/s/${slug}`)
  return mapSystem(data)
}

export async function createDesignSystem(input: {
  name: string
  config: PaletteConfig
  visibility?: Visibility
}): Promise<DesignSystem> {
  const { data } = await apiClient.post<DesignSystem>('/design-systems', {
    ...input,
    config: toBackendConfig(input.config),
  })
  return mapSystem(data)
}

export async function updateDesignSystemConfig(id: string, config: PaletteConfig): Promise<DesignSystem> {
  const previous = configUpdateQueues.get(id) ?? Promise.resolve()
  const request = previous.catch(() => undefined).then(async () => {
    const { data } = await apiClient.patch<DesignSystem>(`/design-systems/${id}`, {
      config: toBackendConfig(config),
    })
    return mapSystem(data)
  })
  const queueEntry = request.then(() => undefined, () => undefined)
  configUpdateQueues.set(id, queueEntry)
  void queueEntry.then(() => {
    if (configUpdateQueues.get(id) === queueEntry) configUpdateQueues.delete(id)
  })
  return request
}

export async function renameDesignSystem(id: string, name: string): Promise<DesignSystem> {
  const { data } = await apiClient.patch<DesignSystem>(`/design-systems/${id}`, { name })
  return data
}

export async function updateDesignSystemVisibility(id: string, visibility: Visibility): Promise<DesignSystem> {
  const { data } = await apiClient.patch<DesignSystem>(`/design-systems/${id}`, { visibility })
  return data
}

export async function listDesignSystemVersions(id: string): Promise<DesignSystemVersion[]> {
  const { data } = await apiClient.get<DesignSystemVersion[]>(`/design-systems/${id}/versions`)
  return data.map((version) => ({ ...version, config: fromBackendConfig(version.config) }))
}

export async function createDesignSystemVersion(id: string, name: string): Promise<DesignSystemVersion> {
  const { data } = await apiClient.post<DesignSystemVersion>(`/design-systems/${id}/versions`, { name })
  return { ...data, config: fromBackendConfig(data.config) }
}

export async function updateDesignSystemVersionReview(id: string, versionNo: number, status: ReviewStatus): Promise<DesignSystemVersion> {
  const { data } = await apiClient.patch<DesignSystemVersion>(`/design-systems/${id}/versions/${versionNo}/review`, { status })
  return { ...data, config: fromBackendConfig(data.config) }
}

export async function listDesignSystemReviewComments(id: string, versionNo: number): Promise<DesignSystemReviewComment[]> {
  const { data } = await apiClient.get<DesignSystemReviewComment[]>(`/design-systems/${id}/versions/${versionNo}/comments`)
  return data
}

export async function createDesignSystemReviewComment(id: string, versionNo: number, body: string): Promise<DesignSystemReviewComment> {
  const { data } = await apiClient.post<DesignSystemReviewComment>(`/design-systems/${id}/versions/${versionNo}/comments`, { body })
  return data
}

export async function deleteDesignSystem(id: string): Promise<void> {
  await apiClient.delete(`/design-systems/${id}`)
}

export async function forkDesignSystem(id: string): Promise<DesignSystem> {
  const { data } = await apiClient.post<DesignSystem>(`/design-systems/${id}/fork`)
  return mapSystem(data)
}

export async function recordDesignSystemView(id: string): Promise<{ viewCount: number }> {
  const { data } = await apiClient.post<{ viewCount: number }>(`/design-systems/${id}/view`)
  return data
}

export async function getDesignSystemEngagement(id: string): Promise<DesignSystemEngagement> {
  const { data } = await apiClient.get<DesignSystemEngagement>(`/design-systems/${id}/engagement`)
  return data
}

export async function toggleDesignSystemLike(
  id: string,
): Promise<{ liked: boolean; likeCount: number }> {
  const { data } = await apiClient.post<{ liked: boolean; likeCount: number }>(
    `/design-systems/${id}/like`,
  )
  return data
}

export async function getFollowStatus(
  userId: string,
): Promise<{ following: boolean; followerCount: number }> {
  const { data } = await apiClient.get<{ following: boolean; followerCount: number }>(
    `/users/${userId}/follow-status`,
  )
  return data
}

export async function toggleFollow(
  userId: string,
): Promise<{ following: boolean; followerCount: number }> {
  const { data } = await apiClient.post<{ following: boolean; followerCount: number }>(
    `/users/${userId}/follow`,
  )
  return data
}

export async function exportDesignSystem(id: string, format: ExportFormat): Promise<ExportResult> {
  if (format === 'png' || format === 'pdf') {
    const { data, headers } = await apiClient.get<Blob>(`/design-systems/${id}/export`, {
      params: { format },
      responseType: 'blob',
    })
    const disposition = headers['content-disposition']
    const filename = /filename="?([^";]+)"?/i.exec(disposition ?? '')?.[1] ?? `palette.${format}`
    return { format, filename, content: data }
  }

  const { data } = await apiClient.get<ExportResult>(`/design-systems/${id}/export`, {
    params: { format },
  })
  return data
}

export function designSystemError(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null) {
    const response = 'response' in error ? (error as { response?: { data?: unknown } }).response : undefined
    const data = response?.data
    if (typeof data === 'object' && data !== null && 'diagnostic' in data) {
      const diagnostic = (data as { diagnostic?: unknown }).diagnostic
      if (typeof diagnostic === 'object' && diagnostic !== null) {
        const details = diagnostic as { message?: unknown; suggestedAction?: unknown; tokenPath?: unknown; code?: unknown }
        const message = typeof details.message === 'string' ? details.message : fallback
        const action = typeof details.suggestedAction === 'string' ? details.suggestedAction : ''
        const token = typeof details.tokenPath === 'string' ? ` (${details.tokenPath})` : ''
        const code = typeof details.code === 'string' ? ` [${details.code}]` : ''
        return [message + token + code, action].filter(Boolean).join(' ')
      }
    }
  }
  const status = statusOf(error)
  if (status === 403) return 'You do not have access to this palette.'
  if (status === 404) return 'This palette could not be found.'
  if (status === 429) return 'Too many requests — please try again shortly.'
  if (status === 422) return messageOf(error, 'Please check the palette details and try again.')
  if (status !== undefined && status >= 500) return fallback
  return messageOf(error, fallback)
}
