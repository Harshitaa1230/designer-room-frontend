import type { CSSProperties } from 'react'
import { Copy } from 'lucide-react'
import { useColorStore } from '@/features/design-system/state/useColorStore'
import { buildPalette, readableTextColor } from '@/lib/palette/palette'

const CONTRAST_TOOLTIP = 'Contrast of text on this color. AA >= 4.5, AAA >= 7.'

export function PreviewCard() {
  const primary = useColorStore((state) => state.primary)
  const palette = buildPalette(primary)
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
    '--preview-accent': primary,
  } as CSSProperties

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
              <div
                className="design-preview-swatch is-active"
                style={{
                  backgroundColor: primary,
                  color: readableTextColor(primary),
                  zIndex: 20,
                }}
                aria-label={`Primary: ${primary}`}
                aria-current="true"
              >
                <button
                  type="button"
                  disabled
                  className="design-preview-swatch__select"
                  aria-label="Select primary token"
                />
                <span className="design-preview-swatch__label">Primary</span>
                <span className="design-preview-swatch__meta">
                  <span className="design-preview-swatch__hex design-mono">
                    <span>{primary}</span>
                    <button
                      type="button"
                      disabled
                      className="design-preview-swatch__copy"
                      aria-label={`Copy ${primary}`}
                      title="Copy hex"
                    >
                      <Copy className="size-3.5" aria-hidden="true" />
                    </button>
                  </span>
                  <span className="design-preview-swatch__token">
                    {`primary.${palette.assignedShade}`.toUpperCase()}
                  </span>
                  <span
                    className="design-preview-swatch__contrast"
                    title={CONTRAST_TOOLTIP}
                  >
                    AA
                  </span>
                </span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}
