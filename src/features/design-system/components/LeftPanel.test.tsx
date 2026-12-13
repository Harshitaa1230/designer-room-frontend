import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { generatePalette, type PaletteConfig } from '@dr/color-engine'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/features/design-system/api/mcp', () => ({
  createMcpToken: vi.fn(),
  listMcpOAuthGrants: vi.fn(),
  listMcpTokens: vi.fn(),
  revokeMcpOAuthGrant: vi.fn(),
  revokeMcpToken: vi.fn(),
}))

import { useAuthStore } from '@/store/auth'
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

function renderPanel(showMcpConnect = false) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <LeftPanel
          config={config}
          palette={generatePalette(config)}
          selected={{ role: 'primary', shade: 600 }}
          readOnly={false}
          onBaseColorChange={vi.fn()}
          onHarmonyChange={vi.fn()}
          onRoleColorChange={vi.fn()}
          onOverrideChange={vi.fn()}
          onSelect={vi.fn()}
          showMcpConnect={showMcpConnect}
        />
      </MemoryRouter>
    </QueryClientProvider>,
  )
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
      />,
    )

    const trigger = screen.getByRole('combobox', { name: 'Harmony style' })
    expect(trigger).toHaveTextContent('Analogous')

    fireEvent.click(trigger)
    fireEvent.click(screen.getByText('Triadic'))

    expect(onHarmonyChange).toHaveBeenCalledWith('triadic')
  })
})

describe('LeftPanel MCP disclosure', () => {
  beforeEach(() => {
    useAuthStore.setState({ status: 'guest', accessToken: null, user: null })
  })

  it('collapses and expands the MCP card', () => {
    renderPanel(true)

    const toggle = screen.getByRole('button', { name: 'Integrations' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Copy MCP endpoint' })).toBeInTheDocument()

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'Copy MCP endpoint' })).not.toBeInTheDocument()
    expect(screen.getByText('AI')).toBeInTheDocument()

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Copy MCP endpoint' })).toBeInTheDocument()
  })
})
