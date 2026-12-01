import { apiClient, messageOf, statusOf } from '@/lib/api'
import type { PaletteConfig, Visibility } from '@dr/color-engine'

export interface DesignSystem {
  id: string
  name: string
  config: PaletteConfig
  visibility: Visibility
  slug: string
  forkedFromId: string | null
  createdAt: string
  updatedAt: string
}

export interface DesignSystemPreset {
  id: string
  name: string
  config: PaletteConfig
  tags: string[]
}

export type ExportFormat = 'css' | 'tailwind' | 'json' | 'figma'

export interface ExportResult {
  format: ExportFormat
  filename: string
  content: string
}

export const EXPORT_FORMATS: ExportFormat[] = ['css', 'tailwind', 'json', 'figma']

export const EXPORT_LABELS: Record<ExportFormat, string> = {
  css: 'CSS variables',
  tailwind: 'Tailwind',
  json: 'Tokens JSON',
  figma: 'Figma',
}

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
  const { data } = await apiClient.get<DesignSystem[]>('/design-systems')
  return data.map(mapSystem)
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
  const { data } = await apiClient.patch<DesignSystem>(`/design-systems/${id}`, {
    config: toBackendConfig(config),
  })
  return mapSystem(data)
}

export async function renameDesignSystem(id: string, name: string): Promise<DesignSystem> {
  const { data } = await apiClient.patch<DesignSystem>(`/design-systems/${id}`, { name })
  return data
}

export async function updateDesignSystemVisibility(id: string, visibility: Visibility): Promise<DesignSystem> {
  const { data } = await apiClient.patch<DesignSystem>(`/design-systems/${id}`, { visibility })
  return data
}

export async function deleteDesignSystem(id: string): Promise<void> {
  await apiClient.delete(`/design-systems/${id}`)
}

export async function forkDesignSystem(id: string): Promise<DesignSystem> {
  const { data } = await apiClient.post<DesignSystem>(`/design-systems/${id}/fork`)
  return mapSystem(data)
}

export async function exportDesignSystem(id: string, format: ExportFormat): Promise<ExportResult> {
  const { data } = await apiClient.get<ExportResult>(`/design-systems/${id}/export`, {
    params: { format },
  })
  return data
}

export function designSystemError(error: unknown, fallback: string): string {
  const status = statusOf(error)
  if (status === 403) return 'You do not have access to this palette.'
  if (status === 404) return 'This palette could not be found.'
  if (status === 429) return 'Too many requests — please try again shortly.'
  if (status === 422) return messageOf(error, 'Please check the palette details and try again.')
  return messageOf(error, fallback)
}
