import type { CSSProperties } from 'react'
import { Copy, Maximize2 } from 'lucide-react'
import { SAMPLE_PRIMARY } from '@/features/design-system/mock'

const CONTRAST_TOOLTIP = 'Contrast of text on this color. AA >= 4.5, AAA >= 7.'

const GROUPS = [
  { id: 'primary', label: 'Primary', token: 'primary.500', value: SAMPLE_PRIMARY, active: true },
  { id: 'secondary', label: 'Secondary', token: 'secondary.500', value: '#FF8D64', active: false },
  { id: 'accent', label: 'Accent', token: 'accent.500', value: '#D24900', active: false },
  { id: 'neutral', label: 'Neutral', token: 'neutral.500', value: '#712300', active: false },
] as const

const SEMANTIC_SWATCHES = [
  { id: 'semantic.success', label: 'Success', value: '#FFD0BF', textColor: '#431100' },
  { id: 'semantic.warning', label: 'Warning', value: '#FFE5DC', textColor: '#431100' },
  { id: 'semantic.error', label: 'Error', value: '#FF8D64', textColor: '#FFFFFF' },
  { id: 'semantic.info', label: 'Info', value: '#FFF2ED', textColor: '#431100' },
] as const

export function PreviewCard() {
  const background = '#250600'
  const surface = '#431100'
  const text = '#FFF2ED'
  const muted = '#FF8D64'
  const border = '#712300'

  const frameStyle = {
    '--preview-frame-max': '620px',
    backgroundColor: background,
    color: text,
    borderColor: border,
    '--preview-bg': background,
    '--preview-surface': surface,
    '--preview-text': text,
    '--preview-muted': muted,
    '--preview-border': border,
    '--preview-accent': SAMPLE_PRIMARY,
  } as CSSProperties

  const gradientColors = [...GROUPS.map((group) => group.value), ...SEMANTIC_SWATCHES.map((swatch) => swatch.value)]

  return (
    <div
      className="design-preview-canvas"
      role="region"
      aria-label="Live color system preview"
      tabIndex={0}
    >
      <div className="design-preview-stage">
        <article className="design-preview-frame" style={frameStyle}>
          <div className="design-preview-body">
            <div className="design-preview-stack" aria-label="Sample palette">
              {GROUPS.map((group, index) => (
                <div
                  key={group.id}
                  className={`design-preview-swatch ${group.active ? 'is-active' : ''}`}
                  style={{
                    backgroundColor: group.value,
                    color: '#FFFFFF',
                    zIndex: group.active ? 20 : index + 1,
                  }}
                  aria-label={`${group.label}: ${group.value}`}
                  aria-current={group.active ? 'true' : undefined}
                >
                  <button
                    type="button"
                    disabled
                    className="design-preview-swatch__select"
                    aria-label={`Select ${group.id} token`}
                  />
                  <span className="design-preview-swatch__label">{group.label}</span>
                  <span className="design-preview-swatch__meta">
                    <span className="design-preview-swatch__hex design-mono">
                      <span>{group.value}</span>
                      <button
                        type="button"
                        disabled
                        className="design-preview-swatch__copy"
                        aria-label={`Copy ${group.value}`}
                        title="Copy hex"
                      >
                        <Copy className="size-3.5" aria-hidden="true" />
                      </button>
                    </span>
                    <span className="design-preview-swatch__token">
                      {group.token.toUpperCase()}
                    </span>
                    <span
                      className="design-preview-swatch__contrast"
                      title={CONTRAST_TOOLTIP}
                    >
                      AA
                    </span>
                  </span>
                </div>
              ))}

              <div
                className="design-preview-swatch is-semantic"
                style={{ backgroundColor: surface, color: text, zIndex: 5 }}
                aria-label={`Semantic: ${SEMANTIC_SWATCHES.map((swatch) => swatch.value).join(' · ')}`}
              >
                <button
                  type="button"
                  disabled
                  className="design-preview-swatch__select"
                  aria-label="Raise semantic color pill"
                />
                <span className="design-preview-swatch__label">
                  Semantic
                  <span
                    className="design-preview-swatch__contrast"
                    title={CONTRAST_TOOLTIP}
                  >
                    AA
                  </span>
                </span>
                <div className="design-preview-swatch__semantic">
                  {SEMANTIC_SWATCHES.map((swatch) => (
                    <div
                      key={swatch.id}
                      className="design-preview-swatch__semantic-segment"
                      style={{ backgroundColor: swatch.value, color: swatch.textColor }}
                    >
                      <button
                        type="button"
                        disabled
                        className="design-preview-swatch__semantic-select"
                        aria-label={`Select ${swatch.label.toLowerCase()} semantic color`}
                      />
                      <span className="design-preview-swatch__semantic-name">{swatch.label}</span>
                      <span className="design-preview-swatch__semantic-value design-mono">
                        <span>{swatch.value}</span>
                        <button
                          type="button"
                          disabled
                          className="design-preview-swatch__copy"
                          aria-label={`Copy ${swatch.value}`}
                          title="Copy hex"
                        >
                          <Copy className="size-3.5" aria-hidden="true" />
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div
              className="design-preview-gradient"
              aria-label="Palette gradient preview"
              style={{ backgroundImage: `linear-gradient(90deg in oklch, ${gradientColors.join(', ')})` }}
            >
              <span className="design-preview-gradient__label">Gradient</span>
              <button
                type="button"
                disabled
                className="design-preview-gradient__expand"
                aria-label="Expand gradient"
                title="Expand gradient"
              >
                <Maximize2 className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}
