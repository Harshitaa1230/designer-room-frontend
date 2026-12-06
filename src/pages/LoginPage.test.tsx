import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { LoginPage } from '@/pages/LoginPage'
import { useAuthStore } from '@/store/auth'

describe('LoginPage OAuth feedback', () => {
  beforeEach(() => {
    useAuthStore.getState().setGuest()
  })

  it.each([
    ['oauth-cancelled', 'Sign-in was cancelled. You can try again whenever you’re ready.'],
    ['oauth-failed', 'Google sign-in could not be completed. Please try again.'],
  ])('shows a safe message for %s', (error, message) => {
    render(
      <MemoryRouter initialEntries={[`/login?error=${error}`]}>
        <LoginPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent(message)
  })
})
