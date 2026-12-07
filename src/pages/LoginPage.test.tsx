import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LoginPage } from '@/pages/LoginPage'
import { useAuthStore } from '@/store/auth'

const startGoogleLogin = vi.fn()
const startFigmaLogin = vi.fn()

vi.mock('@/lib/api', () => ({
  startGoogleLogin: () => startGoogleLogin(),
  startFigmaLogin: () => startFigmaLogin(),
}))

function renderPage(entry = '/login') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <LoginPage />
    </MemoryRouter>,
  )
}

describe('LoginPage OAuth feedback', () => {
  beforeEach(() => {
    useAuthStore.getState().setGuest()
    startGoogleLogin.mockReset()
    startFigmaLogin.mockReset()
  })

  it.each([
    ['oauth-cancelled', 'Sign-in was cancelled. You can try again whenever you’re ready.'],
    ['oauth-failed', 'Sign-in could not be completed. Please try again.'],
  ])('shows a safe message for %s', (error, message) => {
    renderPage(`/login?error=${error}`)

    expect(screen.getByRole('alert')).toHaveTextContent(message)
  })
})

describe('LoginPage providers', () => {
  beforeEach(() => {
    useAuthStore.getState().setGuest()
    startGoogleLogin.mockReset()
    startFigmaLogin.mockReset()
  })

  it('offers both sign-in providers', () => {
    renderPage()

    expect(screen.getByRole('button', { name: /continue with google/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /continue with figma/i })).toBeInTheDocument()
  })

  it('starts the Figma flow from the Figma button', () => {
    renderPage()

    fireEvent.click(screen.getByRole('button', { name: /continue with figma/i }))

    expect(startFigmaLogin).toHaveBeenCalledOnce()
    expect(startGoogleLogin).not.toHaveBeenCalled()
  })
})
