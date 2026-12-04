import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { HomePage } from '@/pages/HomePage'

const renderHome = () =>
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  )

describe('HomePage', () => {
  it('renders the main hero heading', () => {
    renderHome()
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Where Design\s*Meets Engineering/i,
      }),
    ).toBeInTheDocument()
  })

  it('does not render the removed start practising CTA', () => {
    renderHome()
    expect(screen.queryByRole('link', { name: /start practising/i })).not.toBeInTheDocument()
  })

  it('does not render the video placeholder', () => {
    renderHome()
    expect(screen.queryByText(/video coming soon/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/studio walkthrough/i)).not.toBeInTheDocument()
  })

  it('renders the studio suggestion links', () => {
    renderHome()
    const studios = screen.getByRole('navigation', { name: /explore designers room studios/i })
    expect(studios).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Craftroom' })).toHaveAttribute('href', '/craftroom')
    expect(screen.getByRole('link', { name: 'Gradient Studio' })).toHaveAttribute('href', '/gradient')
    expect(screen.getByRole('link', { name: 'Icons' })).toHaveAttribute(
      'href',
      '/craftroom?studio=icons',
    )
  })
})
