import { useId, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import {
  SCALE_ROLES,
  SEMANTIC_NAMES,
  SHADES,
  type ColorSelection,
  type GeneratedPalette,
} from '@dr/color-engine'

interface MiniTimelineProps {
  palette: GeneratedPalette
  selected: ColorSelection
  onSelect: (selection: ColorSelection) => void
}

export function MiniTimeline({ palette, selected, onSelect }: MiniTimelineProps) {
  const [open, setOpen] = useState(true)
  const tracksId = useId()
  const toggleLabel = open ? 'Collapse color timeline' : 'Expand color timeline'

  return (
    <section className={`design-section design-section--timeline ${open ? '' : 'is-collapsed'}`}>
      <div className="design-section__header design-section__header--disclosure">
        <h3 className="design-section__heading">
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-expanded={open}
            aria-controls={tracksId}
            title={toggleLabel}
            className="design-section__toggle"
          >
            <ChevronDown
              className={`design-section__toggle-icon ${open ? 'is-open' : ''}`}
              aria-hidden="true"
            />
            Color timeline
          </button>
        </h3>
        <span className="design-section__meta">50–950</span>
      </div>
      {open && (
        <div id={tracksId} className="design-mini-timeline">
          <div className="design-mini-timeline__ruler" aria-hidden="true">
            <span />
            <div className="design-mini-timeline__scale">
              {SHADES.map((shade) => <span key={shade}>{shade}</span>)}
            </div>
          </div>
          {SCALE_ROLES.map((role) => (
            <div key={role} className="design-mini-timeline__row">
              <span className="design-mini-timeline__label">{role}</span>
              <div className="design-mini-timeline__swatches">
                {SHADES.map((shade) => {
                  const active = selected.role === role && selected.shade === shade
                  return (
                    <button
                      key={shade}
                      type="button"
                      onClick={() => onSelect({ role, shade })}
                      aria-label={`${role} ${shade}, ${palette[role][shade].toUpperCase()}`}
                      aria-pressed={active}
                      data-tooltip={`${role}.${shade} · ${shade} · ${palette[role][shade].toUpperCase()}`}
                      className={`design-mini-timeline__swatch ${active ? 'is-selected' : ''}`}
                      style={{ backgroundColor: palette[role][shade] }}
                    />
                  )
                })}
              </div>
            </div>
          ))}

          <div className="design-mini-timeline__row design-mini-timeline__row--semantic">
            <span className="design-mini-timeline__label">Semantic</span>
            <div className="design-mini-timeline__swatches design-mini-timeline__swatches--semantic">
              {SEMANTIC_NAMES.map((name) => {
                const role = `semantic.${name}` as const
                const active = selected.role === role
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => onSelect({ role })}
                    aria-label={`semantic ${name}, ${palette.semantic[name].toUpperCase()}`}
                    aria-pressed={active}
                    data-tooltip={`semantic.${name}.base · 500 · ${palette.semantic[name].toUpperCase()}`}
                    className={`design-mini-timeline__swatch design-mini-timeline__swatch--semantic ${active ? 'is-selected' : ''}`}
                    style={{ backgroundColor: palette.semantic[name] }}
                  />
                )
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
