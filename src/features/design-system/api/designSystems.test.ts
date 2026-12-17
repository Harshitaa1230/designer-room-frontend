import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PaletteConfig } from '@dr/color-engine'

vi.mock('@/lib/api', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
  messageOf: (_error: unknown, fallback: string) => fallback,
  statusOf: () => undefined,
}))

import { apiClient } from '@/lib/api'
import {
  EXPORT_FORMATS,
  createDesignSystem,
  designSystemError,
  deleteDesignSystem,
  exportDesignSystem,
  fromBackendConfig,
  forkDesignSystem,
  getDesignSystem,
  getPublicSystem,
  listDesignSystems,
  listPresets,
  renameDesignSystem,
  updateDesignSystemConfig,
  updateDesignSystemVisibility,
  toBackendConfig,
} from '@/features/design-system/api/designSystems'

const config: PaletteConfig = {
  schemaVersion: 1,
  baseColors: { primary: '#ff6a00', secondary: null, accent: null },
  harmonyMode: 'analogous',
  overrides: {},
  locks: [],
  themeModes: { light: true, dark: true },
  neutralTint: 'warm',
}

describe('design systems API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('uses only documented endpoints', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [] })
    vi.mocked(apiClient.post).mockResolvedValue({ data: {} })
    vi.mocked(apiClient.patch).mockResolvedValue({ data: {} })
    vi.mocked(apiClient.delete).mockResolvedValue({ data: undefined })

    await listPresets()
    await listDesignSystems()
    await getDesignSystem('id')
    await getPublicSystem('slug')
    await createDesignSystem({ name: 'Palette', config })
    await updateDesignSystemConfig('id', config)
    await renameDesignSystem('id', 'Renamed')
    await updateDesignSystemVisibility('id', 'public')
    await deleteDesignSystem('id')
    await forkDesignSystem('id')
    await exportDesignSystem('id', 'css')

    expect(apiClient.get).toHaveBeenCalledWith('/presets')
    expect(apiClient.get).toHaveBeenCalledWith('/design-systems')
    expect(apiClient.get).toHaveBeenCalledWith('/design-systems/id')
    expect(apiClient.get).toHaveBeenCalledWith('/s/slug')
    expect(apiClient.post).toHaveBeenCalledWith('/design-systems', { name: 'Palette', config })
    expect(apiClient.post).toHaveBeenCalledWith('/design-systems/id/fork')
    expect(apiClient.patch).toHaveBeenCalledWith('/design-systems/id', { config })
    expect(apiClient.patch).toHaveBeenCalledWith('/design-systems/id', { name: 'Renamed' })
    expect(apiClient.patch).toHaveBeenCalledWith('/design-systems/id', { visibility: 'public' })
    expect(apiClient.delete).toHaveBeenCalledWith('/design-systems/id')
    expect(apiClient.get).toHaveBeenCalledWith('/design-systems/id/export', { params: { format: 'css' } })
  })

  it('reads the paged list envelope and still tolerates an older array response', async () => {
    const item = { id: 'system-1', config, visibility: 'private' as const }
    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: { items: [item], nextCursor: null } })
    await expect(listDesignSystems()).resolves.toEqual([item])

    vi.mocked(apiClient.get).mockResolvedValueOnce({ data: [item] })
    await expect(listDesignSystems()).resolves.toEqual([item])
  })

  it('never sends computed colors in an autosave payload', async () => {
    vi.mocked(apiClient.patch).mockResolvedValue({ data: {} })

    await updateDesignSystemConfig('id', config)

    const [, payload] = vi.mocked(apiClient.patch).mock.calls[0]
    expect(Object.keys(payload as object)).toEqual(['config'])
    expect((payload as { config: PaletteConfig }).config).toEqual(config)
  })

  it('carries engine version through backend-supported extensions', async () => {
    const v2Config: PaletteConfig = { ...config, engineVersion: 2 }
    vi.mocked(apiClient.post).mockResolvedValue({ data: {} })

    await createDesignSystem({ name: 'Palette', config: v2Config })

    const payload = vi.mocked(apiClient.post).mock.calls[0][1] as { config: PaletteConfig }
    expect(payload.config).toEqual({
      ...config,
      extensions: { colorEngineVersion: 2 },
    })
    expect(payload.config).not.toHaveProperty('engineVersion')

    const backendConfig = { ...config, extensions: { colorEngineVersion: 2 } }
    expect(fromBackendConfig(backendConfig)).toEqual({
      ...v2Config,
      extensions: { colorEngineVersion: 2 },
    })
    expect(toBackendConfig(v2Config)).toEqual(backendConfig)
  })

  it('keeps the regeneration counter and theme overrides in the backend config round trip', async () => {
    const persisted: PaletteConfig = {
      ...config,
      engineVersion: 2,
      extensions: {
        colorEngineVersion: 2,
        generationSeed: 19,
        themeOverrides: { dark: { 'primary.500': '#123456' } },
      },
    }
    const backendConfig = toBackendConfig(persisted)

    expect(backendConfig).not.toHaveProperty('engineVersion')
    expect(backendConfig.extensions).toEqual(persisted.extensions)
    expect(fromBackendConfig(backendConfig)).toEqual(persisted)
  })

  it('exposes exactly the four documented export formats', () => {
    expect(EXPORT_FORMATS).toEqual(['css', 'tailwind-v4', 'dtcg', 'figma', 'png', 'pdf'])
  })

  it('surfaces actionable structured palette diagnostics from the API', () => {
    const error = {
      response: {
        data: {
          diagnostic: {
            code: 'PALETTE_INVALID_OVERRIDE',
            message: 'Invalid palette override.',
            tokenPath: 'primary.1000',
            suggestedAction: 'Use a supported token path and a valid HEX value.',
          },
        },
      },
    }
    expect(designSystemError(error, 'Fallback')).toBe(
      'Invalid palette override. (primary.1000) [PALETTE_INVALID_OVERRIDE] Use a supported token path and a valid HEX value.',
    )
  })

  it('keeps unknown server exceptions private while preserving actionable diagnostic fields', () => {
    expect(designSystemError({ response: { status: 500, data: { message: 'secret path /srv/private.ts' } } }, 'Generation failed.'))
      .toBe('Generation failed.')
    expect(designSystemError({ response: { status: 400, data: { diagnostic: {
      code: 'PALETTE_CANDIDATES_REJECTED', message: 'No palette option met the contrast constraint.',
      tokenPath: 'semantic.error', suggestedAction: 'Reduce the minimum contrast requirement.',
    } } } }, 'Fallback')).toContain('(semantic.error) [PALETTE_CANDIDATES_REJECTED] Reduce the minimum contrast requirement.')
  })
})
