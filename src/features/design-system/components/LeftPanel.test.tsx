import { fireEvent, render, screen } from '@testing-library/react'
import { generatePalette, type PaletteConfig } from '@dr/color-engine'
import { describe, expect, it, vi } from 'vitest'
import { LeftPanel } from './LeftPanel'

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

describe('LeftPanel harmony control', () => {
  it('shows the active style and sends the chosen style to the editor', () => {
    const onHarmonyChange = vi.fn()
    render(
      <LeftPanel
        config={config}
        palette={generatePalette(config)}
        selected={{ role: 'primary', shade: 600 }}
        readOnly={false}
        onBaseColorChange={vi.fn()}
        onHarmonyChange={onHarmonyChange}
        onRoleColorChange={vi.fn()}
        onOverrideChange={vi.fn()}
        onSelect={vi.fn()}
        onToggleLock={vi.fn()}
      />,
    )

    const select = screen.getByLabelText('Harmony style')
    expect(select).toHaveValue('analogous')
    expect(screen.getByText(/Nearby hues around the primary color/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /How harmony works/i }))
    expect(screen.getByText(/If you chose Secondary or Accent manually/)).toBeInTheDocument()

    fireEvent.change(select, { target: { value: 'triadic' } })

    expect(onHarmonyChange).toHaveBeenCalledWith('triadic')
  })
})
