import { Lock, LockOpen } from 'lucide-react'
import {
  SCALE_ROLES,
  SEMANTIC_NAMES,
  SHADES,
  isRoleLocked,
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
}

export function MiniTimeline({
  config,
  palette,
  selected,
  readOnly,
  onSelect,
  onToggleLock,
}: MiniTimelineProps) {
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
        className={`${ICON_BUTTON_CLASS} design-mini-timeline__lock`}
      >
        {locked ? <Lock className="size-3" aria-hidden="true" /> : <LockOpen className="size-3" aria-hidden="true" />}
      </button>
    )
  }

  return (
    <section className="design-section design-section--timeline">
      <div className="design-section__header">
        <h3>Color timeline</h3>
        <span className="design-section__meta">50–950</span>
      </div>
      <div className="design-mini-timeline">
        <div className="design-mini-timeline__ruler" aria-hidden="true">
          <span />
          <span />
          <div className="design-mini-timeline__scale">
            {SHADES.map((shade) => <span key={shade}>{shade}</span>)}
          </div>
        </div>
        {SCALE_ROLES.map((role) => (
          <div key={role} className="design-mini-timeline__row">
            {lockButton(role, role)}
            <span className="design-mini-timeline__label">{role}</span>
            <div className="design-mini-timeline__swatches">
              {SHADES.map((shade) => {
                const active = selected.role === role && selected.shade === shade
                return (
                  <button
                    key={shade}
                    type="button"
                    onClick={() => onSelect({ role, shade })}
                    aria-label={`${role} ${shade}`}
                    aria-pressed={active}
                    title={`${role}.${shade} · ${palette[role][shade].toUpperCase()}`}
                    className={`design-mini-timeline__swatch ${active ? 'is-selected' : ''}`}
                    style={{ backgroundColor: palette[role][shade] }}
                  />
                )
              })}
            </div>
          </div>
        ))}

        <div className="design-mini-timeline__row design-mini-timeline__row--semantic">
          {lockButton('semantic', 'semantic colors')}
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
                  aria-label={`semantic ${name}`}
                  aria-pressed={active}
                  title={`semantic.${name} · ${palette.semantic[name].toUpperCase()}`}
                  className={`design-mini-timeline__swatch design-mini-timeline__swatch--semantic ${active ? 'is-selected' : ''}`}
                  style={{ backgroundColor: palette.semantic[name] }}
                />
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
