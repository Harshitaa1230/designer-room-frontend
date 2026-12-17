import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { CRAFTROOM_EXPORT_EVENT } from '@/components/Navbar'
import { useQuery } from '@tanstack/react-query'
import { Group, Panel, Separator, usePanelRef } from 'react-resizable-panels'
import { Cable, Menu, PanelRight, Sparkles, Upload } from 'lucide-react'
import { type ColorRole, type ColorSelection } from '@dr/color-engine'
import { generateBuilderPreview } from '@/features/design-system/state/builderPreview'
import {
  createDesignSystem,
  designSystemError,
  getDesignSystem,
  renameDesignSystem,
  updateDesignSystemConfig,
  type DesignSystem,
  type ExportFormat,
} from '@/features/design-system/api/designSystems'
import { useAutosave } from '@/features/design-system/state/useAutosave'
import {
  consumePendingBuilderAction,
  rememberPendingBuilderAction,
  type PendingBuilderAction,
} from '@/features/design-system/state/pendingAction'
import {
  createDefaultConfig,
  normalizePaletteConfig,
  parseImportedPaletteConfig,
  usePaletteStore,
  type PaletteSaveSnapshot,
  type PreviewMode,
} from '@/features/design-system/state/usePaletteStore'
import { TopBar } from '@/features/design-system/components/TopBar'
import { LeftPanel, type EditorTab } from '@/features/design-system/components/LeftPanel'
import { InterfacePreview } from '@/features/design-system/components/InterfacePreview'
import { PreviewCard } from '@/features/design-system/components/PreviewCard'
import { ExportModal } from '@/features/design-system/components/ExportModal'
import { PaletteStarter } from '@/features/design-system/components/PaletteStarter'
import { AIPromptModal } from '@/features/design-system/components/AIPromptModal'
import { ReviewModal } from '@/features/design-system/components/ReviewModal'
import { IntegrationsModal } from '@/features/design-system/components/IntegrationsModal'
import { SharePopover } from '@/features/design-system/components/SharePopover'
import { LoginPrompt } from '@/features/design-system/components/LoginPrompt'
import { UpgradeDialog } from '@/features/design-system/components/UpgradeDialog'
import { Seo } from '@/components/Seo'
import { rememberAuthRedirect } from '@/lib/authRedirect'
import { useAuthStore } from '@/store/auth'
import { PANEL_CLASS, SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'

interface BuilderProps {
  readOnly?: boolean
  embedded?: boolean
  initialSystem?: DesignSystem | null
  onFork?: () => void
}

interface LoginState {
  action: PendingBuilderAction
  message: string
}

function useIsCompactEditor() {
  const [compact, setCompact] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches,
  )

  useEffect(() => {
    const query = window.matchMedia('(max-width: 1023px)')
    const update = () => setCompact(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return compact
}

export function Builder({ readOnly = false, embedded = false, initialSystem = null, onFork }: BuilderProps) {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const status = useAuthStore((state) => state.status)
  const compact = useIsCompactEditor()

  const storedName = usePaletteStore((state) => state.name)
  const storedConfig = usePaletteStore((state) => state.config)
  const storedSelected = usePaletteStore((state) => state.selected)
  const storedPreviewMode = usePaletteStore((state) => state.previewMode)
  const systemId = usePaletteStore((state) => state.systemId)
  const slug = usePaletteStore((state) => state.slug)
  const visibility = usePaletteStore((state) => state.visibility)
  const storedSaveStatus = usePaletteStore((state) => state.saveStatus)
  const dirty = usePaletteStore((state) => state.dirty)
  const storedErrorMessage = usePaletteStore((state) => state.errorMessage)
  const historyLength = usePaletteStore((state) => state.history.length)
  const futureLength = usePaletteStore((state) => state.future.length)

  const [shareOpen, setShareOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState<ExportFormat>('css')
  const [colorEditorMode, setColorEditorMode] = useState<EditorTab>('automatic')
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [starterOpen, setStarterOpen] = useState(false)
  const [aiPromptOpen, setAiPromptOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [integrationsOpen, setIntegrationsOpen] = useState(false)
  const [login, setLogin] = useState<LoginState | null>(null)
  const [readOnlyName] = useState(() => initialSystem?.name ?? 'Untitled palette')
  const [normalizedReadOnlyConfig] = useState(() => normalizePaletteConfig(initialSystem?.config))
  const readOnlyConfigError = initialSystem && !normalizedReadOnlyConfig
    ? 'This palette has an unsupported or missing harmony mode and could not be opened.'
    : null
  const readOnlyConfig = normalizedReadOnlyConfig ?? createDefaultConfig()
  const [readOnlySelected, setReadOnlySelected] = useState<ColorSelection>(() => ({ role: 'primary', shade: 50 }))
  const [readOnlyPreviewMode, setReadOnlyPreviewMode] = useState<PreviewMode>('dark')

  const name = readOnly ? readOnlyName : storedName
  const config = readOnly ? readOnlyConfig : storedConfig
  const selected = readOnly ? readOnlySelected : storedSelected
  const previewMode = readOnly ? readOnlyPreviewMode : storedPreviewMode
  const saveStatus = readOnly ? 'Saved' : storedSaveStatus
  const errorMessage = readOnly ? readOnlyConfigError : storedErrorMessage
  const savedNameRef = useRef(name)
  const pendingHandledRef = useRef(false)
  const saveTaskRef = useRef<Promise<DesignSystem | null> | null>(null)
  const importFileRef = useRef<HTMLInputElement>(null)

  const palette = useMemo(
    () => generateBuilderPreview(config, previewMode === 'dark' ? 'dark' : 'light'),
    [config, previewMode],
  )
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false)
  const diagnosticPalettes = useMemo(() => diagnosticsOpen ? {
    light: generateBuilderPreview(config, 'light'),
    dark: generateBuilderPreview(config, 'dark'),
  } : null, [config, diagnosticsOpen])
  const idParam = searchParams.get('id')

  useAutosave({ enabled: !readOnly && status === 'authed', systemId })

  const openedQuery = useQuery({
    queryKey: ['design-system', idParam],
    queryFn: () => getDesignSystem(idParam!),
    enabled: !readOnly && status === 'authed' && Boolean(idParam),
    retry: false,
  })

  useEffect(() => {
    if (!readOnly && openedQuery.data) usePaletteStore.getState().loadSystem(openedQuery.data)
  }, [openedQuery.data, readOnly])

  useEffect(() => {
    if (saveStatus === 'Saved') savedNameRef.current = name
  }, [name, saveStatus])

  const requireAuth = useCallback((action: PendingBuilderAction, message: string) => {
    setLogin({ action, message })
  }, [])

  const importPaletteFile = async (file: File) => {
    const state = usePaletteStore.getState()
    if (file.size > 1_000_000) {
      state.setErrorMessage('Palette JSON files must be smaller than 1 MB.')
      return
    }
    try {
      const config = parseImportedPaletteConfig(await file.text())
      usePaletteStore.getState().commitConfig(config)
    } catch (error) {
      usePaletteStore.getState().setErrorMessage(
        error instanceof Error ? error.message : 'Could not import this palette file.',
      )
    }
  }

  const closeStarter = useCallback(() => setStarterOpen(false), [])
  const closeAiPrompt = useCallback(() => setAiPromptOpen(false), [])
  const closeReview = useCallback(() => setReviewOpen(false), [])

  const saveCurrent = useCallback((): Promise<DesignSystem | null> => {
    if (saveTaskRef.current) return saveTaskRef.current

    const task = (async (): Promise<DesignSystem | null> => {
      if (status !== 'authed') {
        requireAuth({ kind: 'save' }, 'Sign in to save this palette to your design systems.')
        return null
      }

      for (let attempt = 0; attempt < 3; attempt += 1) {
        const state = usePaletteStore.getState()
        const snapshot: PaletteSaveSnapshot = {
          documentVersion: state.documentVersion,
          revision: state.revision,
          systemId: state.systemId,
        }
        const safeName = state.name.trim() || 'Untitled palette'
        state.setSaveStatus('Saving')
        state.setErrorMessage(null)

        try {
          let system: DesignSystem
          if (!state.systemId) {
            system = await createDesignSystem({
              name: safeName,
              config: state.config,
              visibility: state.visibility,
            })
          } else {
            if (savedNameRef.current !== safeName) {
              await renameDesignSystem(state.systemId, safeName)
            }
            system = state.dirty
              ? await updateDesignSystemConfig(state.systemId, state.config)
              : await getDesignSystem(state.systemId)
          }

          state.markSaved(system, snapshot)
          const latest = usePaletteStore.getState()
          if (latest.documentVersion !== snapshot.documentVersion) return null
          savedNameRef.current = system.name
          if (
            latest.revision === snapshot.revision &&
            latest.name === system.name &&
            latest.systemId === system.id
          ) return system
        } catch (error) {
          const latest = usePaletteStore.getState()
          if (latest.documentVersion === snapshot.documentVersion) {
            latest.setSaveStatus('Error')
            latest.setErrorMessage(designSystemError(error, 'Could not save your palette.'))
          }
          return null
        }
      }

      const latest = usePaletteStore.getState()
      latest.setSaveStatus('Error')
      latest.setErrorMessage('The palette changed while saving. Try saving again.')
      return null
    })()

    saveTaskRef.current = task
    void task.then(() => {
      if (saveTaskRef.current === task) saveTaskRef.current = null
    }, () => {
      if (saveTaskRef.current === task) saveTaskRef.current = null
    })
    return task
  }, [requireAuth, status])

  const openShare = useCallback(async () => {
    if (status !== 'authed') {
      requireAuth({ kind: 'share' }, 'Sign in to choose who can open this palette.')
      return
    }
    if (!usePaletteStore.getState().systemId) {
      const system = await saveCurrent()
      if (!system) return
    }
    setShareOpen(true)
  }, [requireAuth, saveCurrent, status])

  const openReview = useCallback(async () => {
    const system = await saveCurrent()
    if (system) setReviewOpen(true)
  }, [saveCurrent])

  const openExport = useCallback(
    (format: ExportFormat = 'css') => {
      if (status !== 'authed') {
        requireAuth(
          { kind: 'export', format },
          'Sign in to export this palette as code or files.',
        )
        return
      }
      setExportFormat(format)
      setExportOpen(true)
    },
    [requireAuth, status],
  )

  useEffect(() => {
    if (readOnly || status !== 'authed' || pendingHandledRef.current) return
    pendingHandledRef.current = true
    const action = consumePendingBuilderAction()
    if (!action) return

    void (async () => {
      if (action.kind === 'save') await saveCurrent()
      if (action.kind === 'share') {
        const system = await saveCurrent()
        if (system) setShareOpen(true)
      }
      if (action.kind === 'export') {
        const system = await saveCurrent()
        if (system) {
          setExportFormat(action.format)
          setExportOpen(true)
        }
      }
    })()
  }, [readOnly, saveCurrent, status])

  useEffect(() => {
    if (readOnly) return
    const onOpenExport = () => {
      void openExport()
    }
    window.addEventListener(CRAFTROOM_EXPORT_EVENT, onOpenExport)
    return () => window.removeEventListener(CRAFTROOM_EXPORT_EVENT, onOpenExport)
  }, [openExport, readOnly])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z') return
      const target = event.target as HTMLElement | null
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return
      event.preventDefault()
      if (event.shiftKey) usePaletteStore.getState().redo()
      else usePaletteStore.getState().undo()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const controlsRef = usePanelRef()

  const selectColor = (selection: ColorSelection) =>
    readOnly ? setReadOnlySelected(selection) : usePaletteStore.getState().setSelected(selection)

  const openGradientStudio = () => {
    if (!embedded) {
      navigate('/craftroom?studio=gradient')
      return
    }
    const next = new URLSearchParams(searchParams)
    next.set('studio', 'gradient')
    navigate({ pathname: '/craftroom', search: next.toString() })
  }

  const togglePanel = (ref: { current: { isCollapsed: () => boolean; collapse: () => void; expand: () => void } | null }) => {
    const panel = ref.current
    if (!panel) return
    if (panel.isCollapsed()) panel.expand()
    else panel.collapse()
  }

  const controls = (
    <>
      <LeftPanel
        config={config}
        palette={palette}
        selected={selected}
        activeTab={colorEditorMode}
        onActiveTabChange={setColorEditorMode}
        readOnly={readOnly}
        onBaseColorChange={(color) => usePaletteStore.getState().setAutomaticBaseColor(color)}
        onHarmonyChange={(mode) => usePaletteStore.getState().setAutomaticHarmonyMode(mode)}
        onRoleColorChange={(role: ColorRole, color) => usePaletteStore.getState().setBaseColor(role, color)}
        onOverrideChange={(key, color) => usePaletteStore.getState().setOverrideForKey(key, color)}
        onSelect={selectColor}
        showMcpConnect={!readOnly}
        handoff={{ ensureSaved: saveCurrent }}
      />
      <details className="mx-3 mb-3 rounded-xl border border-white/10 bg-black/10 p-2" onToggle={(event) => setDiagnosticsOpen(event.currentTarget.open)}>
        <summary className="cursor-pointer text-xs font-medium">Contrast and color vision diagnostics</summary>
        {diagnosticPalettes && <InterfacePreview palettes={diagnosticPalettes} />}
      </details>
    </>
  )

  return (
    <div className={`design-editor relative flex ${embedded ? 'h-full min-h-0' : 'h-dvh min-h-[640px]'} flex-col overflow-hidden bg-[var(--neutral-background)] text-[var(--heading-primary)]`}>
      <Seo
        title={readOnly ? `${name} · Designers Room` : 'Craftroom · Designers Room'}
        description="Build, preview, and export a complete color system."
        ogImage={readOnly ? undefined : '/og/craftroom.webp'}
        noindex={!readOnly}
      />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        {!embedded && (
          <TopBar
            readOnly={readOnly}
            embedded={embedded}
            name={name}
            saveStatus={saveStatus}
            canUndo={historyLength > 0}
            canRedo={futureLength > 0}
            previewMode={previewMode}
            onNameChange={(value) => usePaletteStore.getState().setName(value)}
            onUndo={() => usePaletteStore.getState().undo()}
            onRedo={() => usePaletteStore.getState().redo()}
            onPreviewModeChange={(mode) =>
              readOnly ? setReadOnlyPreviewMode(mode) : usePaletteStore.getState().setPreviewMode(mode)
            }
            onSave={() => void saveCurrent()}
            onFork={() => onFork?.()}
            onOpenShare={() => void openShare()}
            onOpenExport={() => void openExport()}
          />
        )}

        {!embedded && (
          <div className="design-subbar">
            <span className="design-subbar__label">
              <span className="design-subbar__dot" aria-hidden="true" />
              Craftroom
            </span>
            <div className="design-subbar__actions">
              <div className="hidden items-center gap-1 lg:flex" aria-label="Panel visibility">
                <button type="button" onClick={() => togglePanel(controlsRef)} className={SUBTLE_BUTTON_CLASS}>
                  <PanelRight className="size-3.5" aria-hidden="true" />
                  Controls
                </button>
              </div>
              {!readOnly && (
                <>
                  <button type="button" onClick={() => usePaletteStore.getState().generateRandomPalette()} className={SUBTLE_BUTTON_CLASS} title="Generate a new complete palette">
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    Generate palette
                  </button>
                  <button type="button" onClick={() => setStarterOpen(true)} className={SUBTLE_BUTTON_CLASS}>
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    Start from...
                  </button>
                  <button type="button" onClick={() => setAiPromptOpen(true)} className={SUBTLE_BUTTON_CLASS}>
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    Copy AI prompt
                  </button>
                  <button type="button" onClick={() => void openReview()} className={SUBTLE_BUTTON_CLASS}>
                    Versions & review
                  </button>
                  <input
                    ref={importFileRef}
                    type="file"
                    accept=".json,application/json"
                    className="sr-only"
                    aria-label="Choose a Designers Room palette or Figma interchange JSON file"
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0]
                      event.currentTarget.value = ''
                      if (file) void importPaletteFile(file)
                    }}
                  />
                  <button type="button" onClick={() => importFileRef.current?.click()} title="Import a Designers Room config or its Figma interchange JSON" className={SUBTLE_BUTTON_CLASS}>
                    <Upload className="size-3.5" aria-hidden="true" />
                    Import palette JSON
                  </button>
                  <button type="button" onClick={() => setIntegrationsOpen(true)} className={SUBTLE_BUTTON_CLASS}>
                    <Cable className="size-3.5" aria-hidden="true" />
                    Integrations
                  </button>
                  {config.engineVersion !== 2 && (
                    <button
                      type="button"
                      onClick={() => setUpgradeOpen(true)}
                      className={SUBTLE_BUTTON_CLASS}
                      title="Preview the v2 color engine before upgrading"
                    >
                      <Sparkles className="size-3.5" aria-hidden="true" />
                      Upgrade to v2
                    </button>
                  )}
                  <button type="button" onClick={() => usePaletteStore.getState().resetToNew()} className={SUBTLE_BUTTON_CLASS}>
                    <Menu className="size-3.5" aria-hidden="true" />
                    New palette
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {(errorMessage || openedQuery.isError) && (
          <div role="alert" className="design-alert">
            {errorMessage ?? designSystemError(openedQuery.error, 'Could not open this palette.')}
          </div>
        )}

        {compact ? (
          <div className="design-compact">
            <section className={`${PANEL_CLASS} min-h-[22rem]`} aria-label="Palette controls">
              {controls}
            </section>
            <section className={`${PANEL_CLASS} min-h-[34rem]`} aria-label="Live preview">
              <PreviewCard
                config={config}
                palette={palette}
                name={name}
                selected={selected}
                mode={previewMode}
                editorMode={colorEditorMode}
                onSelect={selectColor}
                onOpenGradient={openGradientStudio}
              />
            </section>
          </div>
        ) : (
          <Group orientation="horizontal" className="min-h-0 flex-1">
            <Panel defaultSize="80%" minSize="60%">
              <div className={`${PANEL_CLASS} h-full rounded-none border-r-0`}>
                <PreviewCard
                  config={config}
                  palette={palette}
                  name={name}
                  selected={selected}
                  mode={previewMode}
                  editorMode={colorEditorMode}
                  onSelect={selectColor}
                  onOpenGradient={openGradientStudio}
                />
              </div>
            </Panel>

            <Separator className="design-separator w-1" />

            <Panel id="controls" defaultSize="20%" minSize="14%" collapsible collapsedSize="0%" panelRef={controlsRef}>
              <div className={`${PANEL_CLASS} h-full rounded-l-none border-r-0`}>{controls}</div>
            </Panel>
          </Group>
        )}
      </div>

      {!readOnly && (
        <>
          <AIPromptModal open={aiPromptOpen} config={config} mode={previewMode} onClose={closeAiPrompt} />
          <ReviewModal
            open={reviewOpen}
            systemId={systemId}
            canManage={!readOnly}
            canComment={status === 'authed'}
            onEnsureSaved={saveCurrent}
            onClose={closeReview}
          />
          <PaletteStarter
            open={starterOpen}
            currentConfig={config}
            onApply={(nextConfig) => usePaletteStore.getState().commitConfig(nextConfig)}
            onClose={closeStarter}
          />
          <div className="relative z-40">
            <SharePopover
              open={shareOpen}
              systemId={systemId}
              slug={slug}
              visibility={visibility}
              onClose={() => setShareOpen(false)}
              onVisibilityChange={(next) => usePaletteStore.getState().setVisibility(next)}
            />
          </div>
          <ExportModal
            key={exportFormat}
            open={exportOpen}
            systemId={systemId}
            allowRemoteExports={status === 'authed'}
            config={config}
            name={name}
            mode={previewMode}
            initialFormat={exportFormat}
            onEnsureSaved={saveCurrent}
            onClose={() => setExportOpen(false)}
          />
        </>
      )}

      <UpgradeDialog
        open={upgradeOpen && !readOnly && config.engineVersion !== 2}
        config={config}
        onClose={() => setUpgradeOpen(false)}
        onConfirm={() => {
          usePaletteStore.getState().upgradeToV2()
          setUpgradeOpen(false)
        }}
      />

      <IntegrationsModal
        open={integrationsOpen}
        onClose={() => setIntegrationsOpen(false)}
        handoff={{
          ensureSaved: readOnly
            ? async () => initialSystem
            : saveCurrent,
        }}
        onOpenFigmaExport={() => {
          setIntegrationsOpen(false)
          void openExport('figma')
        }}
      />

      {login && (
        <LoginPrompt
          message={login.message}
          onClose={() => setLogin(null)}
          onContinue={() => {
            rememberPendingBuilderAction(login.action)
            rememberAuthRedirect(`${location.pathname}${location.search}`)
            setLogin(null)
          }}
        />
      )}

      {!readOnly && dirty && status === 'authed' && systemId && (
        <span className="sr-only" aria-live="polite">
          Unsaved changes will be saved automatically in two seconds.
        </span>
      )}
    </div>
  )
}
