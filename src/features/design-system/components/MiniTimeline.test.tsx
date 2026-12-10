import { fireEvent, render, screen } from '@testing-library/react'
import { SHADES, generatePalette, type PaletteConfig } from '@dr/color-engine'
import { describe, expect, it, vi } from 'vitest'
import { MiniTimeline } from './MiniTimeline'

const config: PaletteConfig = {
  schemaVersion: 1,
  engineVersion: 2,
  baseColors: { primary: '#ff0000', secondary: null, accent: null },
  harmonyMode: 'analogous',
  overrides: {},
  locks: [],
  themeModes: { light: true, dark: true },
  neutralTint: 'warm',
}

describe('MiniTimeline disclosure', () => {
  it('collapses and restores the tracks while keeping the range label visible', () => {
    render(
      <MiniTimeline
        palette={generatePalette(config)}
        selected={{ role: 'primary', shade: 600 }}
        onSelect={vi.fn()}
      />,
    )

    const toggle = screen.getByRole('button', { name: 'Color timeline' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('button', { name: /^primary \d+/ })).toHaveLength(SHADES.length)

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: /^primary \d+/ })).not.toBeInTheDocument()
    expect(screen.getByText('50–950')).toBeInTheDocument()

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('button', { name: /^primary \d+/ })).toHaveLength(SHADES.length)
  })
})
