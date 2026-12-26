import { Link } from 'react-router-dom'
import { Download, Redo2, Save, Share2, Sun, Undo2 } from 'lucide-react'
import logo from '@/assets/logo.svg'
import {
  ICON_BUTTON_CLASS,
  INPUT_CLASS,
  PRIMARY_BUTTON_CLASS,
  SUBTLE_BUTTON_CLASS,
} from '@/features/design-system/components/ui'

export function TopBar({ embedded = false }: { embedded?: boolean }) {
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
              value="Untitled palette"
              readOnly
              maxLength={100}
              placeholder="Untitled palette"
              className={`${INPUT_CLASS} design-project__input`}
            />
          </label>
          <span className="design-status is-saved" role="status">
            <span className="design-status__dot" aria-hidden="true" />
            Saved
          </span>
        </div>
      </div>

      <div className="design-toolbar__actions">
        <div className="design-button-group" aria-label="History and preview appearance">
          <button type="button" disabled aria-label="Undo" className={ICON_BUTTON_CLASS}>
            <Undo2 className="size-4" aria-hidden="true" />
          </button>
          <button type="button" disabled aria-label="Redo" className={ICON_BUTTON_CLASS}>
            <Redo2 className="size-4" aria-hidden="true" />
          </button>
          <span className="design-button-group__divider" aria-hidden="true" />
          <button
            type="button"
            disabled
            aria-label="Preview light mode"
            title="Preview light mode"
            className={ICON_BUTTON_CLASS}
          >
            <Sun className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="design-button-group">
          <button type="button" disabled className={SUBTLE_BUTTON_CLASS}>
            <Save className="size-3.5" aria-hidden="true" />
            Save
          </button>
          <button type="button" disabled className={SUBTLE_BUTTON_CLASS}>
            <Share2 className="size-3.5" aria-hidden="true" />
            Share
          </button>
        </div>
        <button type="button" disabled className={PRIMARY_BUTTON_CLASS}>
          <Download className="size-4" aria-hidden="true" />
          Export
        </button>
      </div>
    </header>
  )
}
