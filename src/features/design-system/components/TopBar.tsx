import { Link } from 'react-router-dom'
import { Download, Moon, Redo2, Save, Share2, Sun, Undo2, GitFork } from 'lucide-react'
import logo from '@/assets/logo.svg'
import type { PreviewMode, SaveStatus } from '@/features/design-system/state/usePaletteStore'
import {
  ICON_BUTTON_CLASS,
  INPUT_CLASS,
  PRIMARY_BUTTON_CLASS,
  SUBTLE_BUTTON_CLASS,
} from '@/features/design-system/components/ui'

interface TopBarProps {
  readOnly: boolean
  embedded?: boolean
  name: string
  saveStatus: SaveStatus
  canUndo: boolean
  canRedo: boolean
  previewMode: PreviewMode
  onNameChange: (name: string) => void
  onUndo: () => void
  onRedo: () => void
  onPreviewModeChange: (mode: PreviewMode) => void
  onSave: () => void
  onFork: () => void
  onOpenShare: () => void
  onOpenExport: () => void
}

const STATUS_LABEL: Record<SaveStatus, string> = {
  Unsaved: 'Unsaved changes',
  Saving: 'Saving…',
  Saved: 'Saved',
  Error: 'Save failed',
}

const STATUS_TONE: Record<SaveStatus, string> = {
  Unsaved: 'is-unsaved',
  Saving: 'is-saving',
  Saved: 'is-saved',
  Error: 'is-error',
}

export function TopBar({
  readOnly,
  embedded = false,
  name,
  saveStatus,
  canUndo,
  canRedo,
  previewMode,
  onNameChange,
  onUndo,
  onRedo,
  onPreviewModeChange,
  onSave,
  onFork,
  onOpenShare,
  onOpenExport,
}: TopBarProps) {
  return (
    <header className="design-toolbar">
      <div className="design-toolbar__identity">
        {!embedded && (
          <>
            <Link to="/" className="design-brand" aria-label="Designers Room home">
              <img src={logo} alt="Designers Room" className="h-5 w-auto shrink-0 dark:invert-0 light:invert sm:h-6" />
              <span className="design-brand__beta">BETA</span>
            </Link>
            <span className="design-toolbar__divider" aria-hidden="true" />
          </>
        )}

        <div className="design-project">
          <label className="design-project__field">
            <span className="sr-only">Palette name</span>
            <input
              value={name}
              onChange={(event) => onNameChange(event.target.value)}
              disabled={readOnly}
              maxLength={100}
              placeholder="Untitled palette"
              className={`${INPUT_CLASS} design-project__input`}
            />
          </label>
          {!readOnly && (
            <span className={`design-status ${STATUS_TONE[saveStatus]}`} role="status">
              <span className="design-status__dot" aria-hidden="true" />
              {STATUS_LABEL[saveStatus]}
            </span>
          )}
        </div>
      </div>

      <div className="design-toolbar__actions">
        <div className="design-button-group" aria-label="History and preview appearance">
          <button type="button" onClick={onUndo} disabled={readOnly || !canUndo} aria-label="Undo" className={ICON_BUTTON_CLASS}>
            <Undo2 className="size-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={onRedo} disabled={readOnly || !canRedo} aria-label="Redo" className={ICON_BUTTON_CLASS}>
            <Redo2 className="size-4" aria-hidden="true" />
          </button>
          <span className="design-button-group__divider" aria-hidden="true" />
          <button
            type="button"
            onClick={() => onPreviewModeChange(previewMode === 'dark' ? 'light' : 'dark')}
            aria-label={`Preview ${previewMode === 'dark' ? 'light' : 'dark'} mode`}
            title={`Preview ${previewMode === 'dark' ? 'light' : 'dark'} mode`}
            className={ICON_BUTTON_CLASS}
          >
            {previewMode === 'dark' ? <Sun className="size-4" aria-hidden="true" /> : <Moon className="size-4" aria-hidden="true" />}
          </button>
        </div>

        {readOnly ? (
          <button type="button" onClick={onFork} className={PRIMARY_BUTTON_CLASS}>
            <GitFork className="size-4" aria-hidden="true" />
            Fork and edit
          </button>
        ) : (
          <>
            <div className="design-button-group">
              <button type="button" onClick={onSave} className={SUBTLE_BUTTON_CLASS}>
                <Save className="size-3.5" aria-hidden="true" />
                Save
              </button>
              <button type="button" onClick={onOpenShare} className={SUBTLE_BUTTON_CLASS}>
                <Share2 className="size-3.5" aria-hidden="true" />
                Share
              </button>
            </div>
            <button type="button" onClick={onOpenExport} className={PRIMARY_BUTTON_CLASS}>
              <Download className="size-4" aria-hidden="true" />
              Export
            </button>
          </>
        )}
      </div>
    </header>
  )
}
