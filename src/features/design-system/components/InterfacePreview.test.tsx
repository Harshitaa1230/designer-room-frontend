import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { generatePalette } from '@dr/color-engine'
import type { PaletteConfig } from '@dr/color-engine'
import { InterfacePreview } from './InterfacePreview'

const config: PaletteConfig = {
  schemaVersion: 1,
  engineVersion: 2,
  baseColors: { primary: '#e74c3c', secondary: null, accent: null },
  harmonyMode: 'analogous',
  overrides: {},
  locks: [],
  themeModes: { light: true, dark: true },
  neutralTint: 'warm',
}

describe('InterfacePreview diagnostics', () => {
  it('shows shared contrast checks and semantic distinction results for both themes', () => {
    render(<InterfacePreview palette={generatePalette(config)} />)

    expect(screen.getByRole('region', { name: 'light interface preview' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'dark interface preview' })).toBeInTheDocument()
    expect(screen.getAllByLabelText('Contrast checks for rendered component pairs')).toHaveLength(2)
  })

  it('renders engine-generated CVD colors instead of applying local display matrices', () => {
    render(<InterfacePreview palette={generatePalette(config)} />)
    const before = (screen.getAllByRole('button', { name: 'Save changes' })[0] as HTMLButtonElement).style.background

    fireEvent.change(screen.getByLabelText('Color vision simulation'), { target: { value: 'protan' } })

    const after = (screen.getAllByRole('button', { name: 'Save changes' })[0] as HTMLButtonElement).style.background
    expect(after).not.toBe(before)
    expect(screen.getByText(/indicative, not a compliance guarantee/)).toBeInTheDocument()
  })
})
