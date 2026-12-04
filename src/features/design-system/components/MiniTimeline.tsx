import { useState } from 'react'
import { ChevronDown, Lock, LockOpen } from 'lucide-react'
import {
  SCALE_ROLES,
  SEMANTIC_NAMES,
  SHADES,
  isRoleLocked,
  normalizeColor,
  type ColorRole,
  type ColorSelection,
  type GeneratedPalette,
  type PaletteConfig,
  type TrackRole,
} from '@dr/color-engine'
import { ICON_BUTTON_CLASS } from '@/features/design-system/components/ui'

interface MiniTimelineProps {
  config: PaletteConfig
  palette: GeneratedPalette
  selected: ColorSelection
  readOnly: boolean
  onSelect: (selection: ColorSelection) => void
  onToggleLock: (role: ColorRole | TrackRole) => void
  onShadeChange: (key: string, color: string) => void
  onSemanticChange: (name: string, color: string) => void
}

function shadeLabel(role: string, shade: number | string | undefined): string {
  if (shade === undefined) return role
  const value = typeof shade === 'number' ? String(shade) : shade
  return `${role} ${value}`
}

export function MiniTimeline({
  config,
  palette,
  selected,
  readOnly,
  onSelect,
  onToggleLock,
  onShadeChange,
  onSemanticChange,
}: MiniTimelineProps) {
  const [semanticOpen, setSemanticOpen] = useState(true)
  const [shadeDraft, setShadeDraft] = useState<{ key: string; value: string } | null>(null)
  const [semanticDraft, setSemanticDraft] = useState<{ name: string; value: string } | null>(null)

  const lockButton = (role: ColorRole | TrackRole, label: string) => {
    const locked = isRoleLocked(config, role)
    return (
      <button
        type="button"
        onClick={() => onToggleLock(role)}
        disabled={readOnly}
        aria-label={locked ? `Unlock ${label}` : `Lock ${label}`}
        aria-pressed={locked}
        title={locked ? `Unlock ${label}` : `Lock ${label}`}
        className={`${ICON_BUTTON_CLASS} design-scale__lock ${locked ? 'is-locked' : ''}`}
      >
        {locked ? <Lock className="size-3" aria-hidden="true" /> : <LockOpen className="size-3" aria-hidden="true" />}
      </button>
    )
  }

  const isScaleRole = (role: string): role is (typeof SCALE_ROLES)[number] =>
    (SCALE_ROLES as readonly string[]).includes(role)

  const selectedShade = selected.shade !== undefined && isScaleRole(selected.role) ? selected.role : null
  const selectedKey = selectedShade && selected.shade !== undefined ? `${selectedShade}.${selected.shade}` : null
  const selectedShadeColor = selectedShade && selected.shade !== undefined ? palette[selectedShade][selected.shade] : undefined
  const shadeValue = selectedKey && selectedShadeColor
    ? (shadeDraft?.key === selectedKey ? shadeDraft.value : selectedShadeColor)
    : ''
  const shadeInvalid = shadeValue.trim().length > 0 && !normalizeColor(shadeValue)

  return (
    <>
      <section className="design-section design-section--scales">
        <div className="design-section__header">
          <h2>Color scales</h2>
        </div>

        <div className="design-scale">
          {SCALE_ROLES.map((role) => (
            <div key={role} className="design-scale__row">
              {lockButton(role, role)}
              <span className="design-scale__label">{role.charAt(0).toUpperCase() + role.slice(1)}</span>
              <div className="design-scale__swatches">
                {SHADES.map((shade) => {
                  const active = selected.role === role && selected.shade === shade
                  const key = `${role}.${shade}`
                  const color = palette[role][shade]
                  return (
                    <button
                      key={shade}
                      type="button"
                      onClick={() => onSelect({ role, shade })}
                      aria-label={`${role} ${shade}`}
                      aria-pressed={active}
                      title={`${key} · ${color.toUpperCase()}`}
                      className={`design-scale__swatch ${active ? 'is-selected' : ''}`}
                      style={{ backgroundColor: color }}
                    />
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        {selectedShade && selected.shade !== undefined && selectedShadeColor && (
          <div className="design-shade-inspector">
            <div className="design-shade-inspector__meta">
              <span className="design-shade-inspector__label">{shadeLabel(selected.role, selected.shade)}</span>
              <span className="design-shade-inspector__dot" style={{ backgroundColor: selectedShadeColor }} aria-hidden="true" />
            </div>
            <input
              value={shadeValue}
              onChange={(event) => {
                const value = event.target.value
                setShadeDraft({ key: selectedKey!, value })
                const normalized = normalizeColor(value)
                if (normalized) onShadeChange(selectedKey!, normalized)
              }}
              onBlur={() => setShadeDraft(null)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur()
              }}
              disabled={readOnly}
              aria-label={`${selected.role} ${selected.shade} hex`}
              aria-invalid={shadeInvalid}
              spellCheck={false}
              className={`design-shade-inspector__input design-mono ${shadeInvalid ? 'is-invalid' : ''}`}
            />
          </div>
        )}
      </section>

      <section className="design-section design-section--semantic">
        <button
          type="button"
          className="design-section__disclosure"
          aria-expanded={semanticOpen}
          aria-controls="semantic-colors"
          onClick={() => setSemanticOpen((value) => !value)}
        >
          <span className="design-section__header">
            <h2>Semantic colors</h2>
            <span className="design-section__meta">{SEMANTIC_NAMES.length}</span>
          </span>
          <ChevronDown className={`size-3.5 transition-transform duration-150 ${semanticOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>

        {semanticOpen && (
          <div id="semantic-colors" className="design-semantic">
            <div className="design-semantic__lock">{lockButton('semantic', 'semantic colors')}</div>
            <div className="design-semantic__grid">
              {SEMANTIC_NAMES.map((name) => {
                const color = (palette.semantic as Record<string, string>)[name] ?? palette.semantic.info
                const role = `semantic.${name}` as const
                const active = selected.role === role
                const draft = semanticDraft?.name === name ? semanticDraft.value : color
                return (
                  <div key={name} className="design-semantic__item">
                    <button
                      type="button"
                      onClick={() => onSelect({ role })}
                      aria-label={`semantic ${name}`}
                      aria-pressed={active}
                      title={`semantic.${name} · ${color.toUpperCase()}`}
                      className="design-semantic__swatch"
                      style={{ backgroundColor: color }}
                    />
                    <span className="design-semantic__name">{name}</span>
                    <input
                      value={draft}
                      onChange={(event) => {
                        const value = event.target.value
                        setSemanticDraft({ name, value })
                        const normalized = normalizeColor(value)
                        if (normalized) onSemanticChange(name, normalized)
                      }}
                      onBlur={() => setSemanticDraft(null)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') event.currentTarget.blur()
                      }}
                      disabled={readOnly}
                      aria-label={`semantic ${name} hex`}
                      spellCheck={false}
                      className="design-semantic__input design-mono"
                    />
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </section>
    </>
  )
}
