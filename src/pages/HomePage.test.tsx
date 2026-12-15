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
        name: 'Design Meets Engineering.',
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

  it('renders the design studio ticker', () => {
    renderHome()
    expect(screen.getByLabelText('Design studios')).toBeInTheDocument()
    expect(screen.getAllByText('Color Studio').length).toBeGreaterThan(0)
  })
})
