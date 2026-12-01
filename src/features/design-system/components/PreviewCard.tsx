import type { CSSProperties } from 'react'
import {
  colorForSelection,
  readableTextColor,
  type ColorSelection,
  type GeneratedPalette,
} from '@dr/color-engine'
import type { PreviewMode } from '@/features/design-system/state/usePaletteStore'

interface PreviewCardProps {
  palette: GeneratedPalette
  selected: ColorSelection
  mode: PreviewMode
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function PreviewCard({ palette, selected, mode }: PreviewCardProps) {
  const isDark = mode === 'dark'
  const light = palette.neutral[50]
  const dark = palette.neutral[950]
  const background = isDark ? dark : light
  const surface = isDark ? palette.neutral[900] : palette.neutral[100]
  const text = readableTextColor(background, light, dark)
  const surfaceText = readableTextColor(surface, light, dark)
  const muted = isDark ? palette.neutral[400] : palette.neutral[600]
  const border = isDark ? palette.neutral[800] : palette.neutral[200]
  const primary = palette.primary[500]
  const paletteId = primary.replace('#', '').toUpperCase().slice(0, 6)

  const semanticName = selected.role.startsWith('semantic.')
    ? selected.role.slice('semantic.'.length)
    : null
  const selectedToken = semanticName
    ? `semantic.${semanticName}`
    : `${selected.role}.${selected.shade ?? 'base'}`
  const selectedLabel = semanticName
    ? `Semantic · ${titleCase(semanticName)}`
    : `${titleCase(selected.role)} ${selected.shade ?? 'base'}`
  const selectedColor = colorForSelection(palette, selected)
  const selectedText = selectedColor ? readableTextColor(selectedColor, '#ffffff', '#000000') : text

  const frameStyle = {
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

  const selectedStyle = {
    backgroundColor: selectedColor ?? surface,
    color: selectedText,
  } as CSSProperties

  return (
    <div className="design-preview-canvas" aria-label="Live color system preview">
      <div className="design-preview-stage">
        <article className="design-preview-frame" style={frameStyle}>
          <header className="design-preview-header" style={{ color: surfaceText }}>
            <div className="design-preview-identity">
              <span className="design-preview-identity__mark" style={{ backgroundColor: primary }} aria-hidden="true" />
              <span className="design-preview-identity__name">Designers Room</span>
              <span className="design-preview-identity__divider" aria-hidden="true" />
              <span className="design-preview-identity__product">Color Studio</span>
            </div>
            <div className="design-preview-header__meta">
              <span>{isDark ? 'Dark preview' : 'Light preview'}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedToken}</span>
            </div>
          </header>

          <div className="design-preview-body">
            <section className="design-preview-overview" aria-label="Palette overview">
              <div className="design-preview-overview__intro">
                <h2>Selected color</h2>
                <p>The swatch you pick in Palette studio appears here instantly.</p>
              </div>
              <dl className="design-preview-overview__meta">
                <div>
                  <dt>Palette</dt>
                  <dd>CR-{paletteId}</dd>
                </div>
                <div>
                  <dt>Token</dt>
                  <dd>{selectedToken}</dd>
                </div>
                <div>
                  <dt>Value</dt>
                  <dd>{selectedColor?.toUpperCase() ?? '—'}</dd>
                </div>
              </dl>
            </section>

            <section className="design-preview-section" aria-label="Selected swatch">
              <div className="design-preview-section__head">
                <h3>Selected swatch</h3>
                <span>{selectedLabel}</span>
              </div>
              {selectedColor ? (
                <div
                  className="design-preview-selected"
                  style={selectedStyle}
                  aria-label={`${selectedToken} ${selectedColor.toUpperCase()}`}
                >
                  <div className="design-preview-selected__id">
                    <span className="design-preview-selected__label">{selectedLabel}</span>
                    <span className="design-preview-selected__token">{selectedToken}</span>
                  </div>
                  <span className="design-preview-selected__hex design-mono">{selectedColor.toUpperCase()}</span>
                </div>
              ) : (
                <p>No color selected yet.</p>
              )}
            </section>
          </div>

          <footer className="design-preview-footer">
            <span>Designers Room · Color Studio</span>
            <span>CR-{paletteId} · Generated palette</span>
          </footer>
        </article>
      </div>
    </div>
  )
}
