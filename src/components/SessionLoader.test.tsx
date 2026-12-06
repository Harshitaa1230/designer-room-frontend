import { render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SessionLoader } from '@/components/SessionLoader'
import { restoreSession } from '@/lib/api'
import { useAuthStore } from '@/store/auth'

vi.mock('@/lib/api', () => ({ restoreSession: vi.fn() }))

describe('SessionLoader', () => {
  beforeEach(() => {
    document.cookie = 'logged_in=; Max-Age=0; path=/'
    useAuthStore.getState().reset()
    vi.clearAllMocks()
  })

  it('does not call refresh for anonymous visitors', () => {
    render(<SessionLoader />)

    expect(restoreSession).not.toHaveBeenCalled()
    expect(useAuthStore.getState().status).toBe('guest')
  })

  it('restores a session when the non-sensitive session hint exists', () => {
    document.cookie = 'logged_in=1; path=/'

    render(<SessionLoader />)

    expect(restoreSession).toHaveBeenCalledOnce()
  })
})
