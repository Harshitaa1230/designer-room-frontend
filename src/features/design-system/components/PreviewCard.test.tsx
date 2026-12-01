import { render, screen } from '@testing-library/react'
import { generatePalette, type PaletteConfig } from '@dr/color-engine'
import { describe, expect, it } from 'vitest'
import { PreviewCard } from './PreviewCard'

const config: PaletteConfig = {
  schemaVersion: 1,
  engineVersion: 2,
  baseColors: { primary: '#ff6a00', secondary: null, accent: null },
  harmonyMode: 'analogous',
  overrides: {},
  locks: [],
  themeModes: { light: true, dark: true },
  neutralTint: 'warm',
}

const palette = generatePalette(config)

describe('PreviewCard', () => {
  it('renders the selected scale token and color', () => {
    render(<PreviewCard palette={palette} selected={{ role: 'primary', shade: 600 }} mode="light" />)

    expect(screen.getByLabelText('Live color system preview')).toBeInTheDocument()
    expect(screen.getAllByText('primary.600').length).toBeGreaterThan(0)
    expect(
      screen.getByLabelText(`primary.600 ${palette.primary[600].toUpperCase()}`),
    ).toBeInTheDocument()
  })

  it('follows a new selection without an inspector panel', () => {
    const { rerender } = render(
      <PreviewCard palette={palette} selected={{ role: 'primary', shade: 600 }} mode="light" />,
    )
    expect(
      screen.getByLabelText(`primary.600 ${palette.primary[600].toUpperCase()}`),
    ).toBeInTheDocument()

    rerender(
      <PreviewCard palette={palette} selected={{ role: 'semantic.success' }} mode="light" />,
    )

    expect(screen.queryByText('Selected token')).not.toBeInTheDocument()
    expect(
      screen.getByLabelText(`semantic.success ${palette.semantic.success.toUpperCase()}`),
    ).toBeInTheDocument()
  })
})
