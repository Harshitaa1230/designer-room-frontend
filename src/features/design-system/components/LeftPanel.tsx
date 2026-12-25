import { useMemo, useState, type KeyboardEvent } from 'react'
import { ChevronDown, Copy, Sparkles } from 'lucide-react'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'
import { ColorPicker } from '@/features/design-system/components/ColorPicker'
import { useColorStore } from '@/features/design-system/state/useColorStore'
import { buildPalette } from '@/lib/palette/palette'

export type EditorTab = 'automatic' | 'manual'

const MANUAL_ROLES = [
  { label: 'Primary', color: '#FF5A00', token: 'PRIMARY.500' },
  { label: 'Secondary', color: '#FF8D64', token: 'SECONDARY.500' },
  { label: 'Accent', color: '#D24900', token: 'ACCENT.500' },
  { label: 'Neutral', color: '#712300', token: 'NEUTRAL.500' },
  { label: 'Success', color: '#FFD0BF', token: 'SEMANTIC.SUCCESS' },
  { label: 'Warning', color: '#FFE5DC', token: 'SEMANTIC.WARNING' },
  { label: 'Error', color: '#FF8D64', token: 'SEMANTIC.ERROR' },
  { label: 'Info', color: '#FFF2ED', token: 'SEMANTIC.INFO' },
] as const

export function LeftPanel() {
  const [activeTab, setActiveTab] = useState<EditorTab>('automatic')
  const primary = useColorStore((s) => s.primary)
  const setPrimary = useColorStore((s) => s.setPrimary)
  const palette = useMemo(() => buildPalette(primary), [primary])
  const [draft, setDraft] = useState<string | null>(null)

  const commitDraft = () => {
    if (draft) setPrimary(draft)
    setDraft(null)
  }

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      const next = activeTab === 'automatic' ? 'manual' : 'automatic'
      setActiveTab(next)
      document.getElementById(`${next}-tab`)?.focus()
      return
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      const next = event.key === 'Home' ? 'automatic' : 'manual'
      setActiveTab(next)
      document.getElementById(`${next}-tab`)?.focus()
    }
  }

  return (
    <div className="design-panel-body design-controls" role="region" tabIndex={0} aria-label="Color controls">
      <div className="design-controls__mode">
        <div className="design-mode-tabs" role="tablist" aria-label="Color source" onKeyDown={handleTabKeyDown}>
          <button
            id="automatic-tab"
            type="button"
            role="tab"
            aria-selected={activeTab === 'automatic'}
            aria-controls="automatic-panel"
            tabIndex={activeTab === 'automatic' ? 0 : -1}
            onClick={() => setActiveTab('automatic')}
            className="design-mode-tab"
          >
            <span>Automatic</span>
          </button>
          <button
            id="manual-tab"
            type="button"
            role="tab"
            aria-selected={activeTab === 'manual'}
            aria-controls="manual-panel"
            tabIndex={activeTab === 'manual' ? 0 : -1}
            onClick={() => setActiveTab('manual')}
            className="design-mode-tab"
          >
            <span>Manual</span>
          </button>
        </div>
      </div>

      <div id="automatic-panel" role="tabpanel" aria-labelledby="automatic-tab" tabIndex={0} hidden={activeTab !== 'automatic'} className="design-controls__panel">
        {activeTab === 'automatic' && <>
          <section className="design-section">
            <div className="design-section__header">
              <h2>Primary color</h2>
            </div>
            <p className="mb-3 text-[11px] leading-relaxed text-white/60">
              Pick a primary color or choose a shade from its scale. Secondary, accent, neutral, and semantic colors are generated from the selected harmony style.
            </p>
            <div className="design-base-color">
              <ColorPicker
                color={primary}
                readOnly={false}
                onChange={setPrimary}
                label="primary-base"
              />
              <div className="design-field design-field--grow">
                <div className="design-hex-field">
                  <span className="design-hex-field__format" aria-hidden="true">HEX</span>
                  <input
                    id="automatic-hex"
                    value={draft ?? primary}
                    onChange={(event) => {
                      const value = event.target.value
                      setDraft(value)
                      if (/^#[0-9a-fA-F]{6}$/.test(value)) setPrimary(value)
                    }}
                    onBlur={commitDraft}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') commitDraft()
                    }}
                    aria-label="Primary color HEX value"
                    spellCheck={false}
                    className="design-hex-field__input design-mono"
                    placeholder="var(--brand-primary)"
                  />
                  <button
                    type="button"
                    disabled
                    className="design-hex-field__action"
                    aria-label="Copy primary hex color"
                    title="Copy hex"
                  >
                    <Copy className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[10px] font-medium text-white/65">Primary shade</span>
                <span className="text-[9px] text-white/40">Select a shade from the current family</span>
              </div>
              <div className="grid grid-cols-11 gap-1" role="group" aria-label="Choose a primary shade">
                {palette.shades.map(({ shade, hex }) => {
                  const isSelectedShade = shade === palette.assignedShade
                  return (
                    <button
                      key={shade}
                      type="button"
                      disabled
                      aria-label={`Select primary ${shade} (${hex})`}
                      aria-pressed={isSelectedShade}
                      title={`Primary ${shade} · ${hex}`}
                      className={`flex min-w-0 flex-col items-center gap-0.5 rounded-md border p-0.5 ${
                        isSelectedShade
                          ? 'border-orange-400/70 bg-orange-500/10'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/30'
                      }`}
                    >
                      <span className="h-5 w-full rounded-sm" style={{ backgroundColor: hex }} aria-hidden="true" />
                      <span className="text-[8px] leading-none text-white/55">{shade}</span>
                      {shade === palette.assignedShade && <span className="text-[8px] leading-none text-orange-300">Primary</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          </section>

          <section className="design-section">
            <div className="design-section__header">
              <h2>Harmony</h2>
            </div>
            <div className="design-field">
              <div className="design-harmony-control">
                <button
                  id="harmony-mode"
                  type="button"
                  role="combobox"
                  aria-label="Harmony style"
                  aria-haspopup="listbox"
                  aria-expanded={false}
                  aria-controls="harmony-options"
                  disabled
                  className="design-harmony-trigger"
                >
                  <span>Analogous</span>
                  <ChevronDown className="size-3.5 design-harmony-trigger__icon" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>

          <section className="design-section">
            <div className="design-section__header">
              <h2>Generated colors</h2>
              <span className="design-section__meta">Auto</span>
            </div>
            <p className="mb-3 text-[10px] leading-relaxed text-white/55">
              These update automatically from the primary color and harmony. Switch to Manual to edit individual colors.
            </p>
            <div className="design-manual-list" aria-label="Automatically generated colors">
              {MANUAL_ROLES.map((item) => (
                <div key={item.label} className="design-manual-row">
                  <span className="inline-block size-8 shrink-0 rounded-md border border-white/10" style={{ backgroundColor: item.color }} aria-hidden="true" />
                  <div className="design-manual-row__body">
                    <span className="design-manual-row__name">{item.label}</span>
                    <span className="design-manual-row__token">{item.token}</span>
                  </div>
                  <span className="design-manual-row__hex design-mono">{item.color}</span>
                </div>
              ))}
            </div>
          </section>
        </>}
      </div>
      <div id="manual-panel" role="tabpanel" aria-labelledby="manual-tab" tabIndex={0} hidden={activeTab !== 'manual'} className="design-controls__panel">
        {activeTab === 'manual' && <>
          <section className="design-section">
            <div className="design-section__header">
              <h2>Base colors</h2>
              <div className="flex items-center gap-2">
                <span className="design-section__meta">{MANUAL_ROLES.length}</span>
                <button
                  type="button"
                  disabled
                  className={SUBTLE_BUTTON_CLASS}
                  title="Generate a new complete palette"
                >
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Generate palette
                </button>
              </div>
            </div>
            <div className="design-manual-list">
              {MANUAL_ROLES.map((item) => (
                <div key={item.label} className="design-manual-row">
                  <ColorPicker
                    color={item.color}
                    readOnly
                    onChange={setPrimary}
                    label={`${item.label.toLowerCase()} base`}
                    size="sm"
                  />
                  <div className="design-manual-row__body">
                    <span className="design-manual-row__name">{item.label}</span>
                    <span className="design-manual-row__token">
                      {item.token}
                    </span>
                  </div>
                  <span className="design-manual-row__hex design-mono">{item.color}</span>
                </div>
              ))}
            </div>
          </section>
        </>}
      </div>
    </div>
  )
}
