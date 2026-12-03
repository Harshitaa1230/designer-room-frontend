import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Navbar } from '@/components/Navbar'

const renderNavbar = () =>
  render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>,
  )

describe('Navbar', () => {
  it('shows the brand and a single Try It Now CTA into the craftroom', () => {
    renderNavbar()

    expect(screen.getByRole('link', { name: /designers room/i })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: /try it now/i })).toHaveAttribute(
      'href',
      '/craftroom',
    )
  })

  it('no longer renders the old nav options or login CTA', () => {
    renderNavbar()

    expect(screen.queryByRole('link', { name: 'Craftroom' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Gradient Studio' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument()
  })
})
