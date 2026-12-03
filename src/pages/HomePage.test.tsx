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

  it('renders the hero CTAs', () => {
    renderHome()
    expect(screen.getByRole('link', { name: /start practising/i })).toHaveAttribute(
      'href',
      '/login',
    )
  })

  it('renders the video placeholder beside the copy', () => {
    renderHome()
    expect(screen.getByText(/video coming soon/i)).toBeInTheDocument()
    expect(screen.getByText(/studio walkthrough/i)).toBeInTheDocument()
  })
})
