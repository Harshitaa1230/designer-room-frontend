import { beforeEach, describe, expect, it } from 'vitest'
import {
  DEFAULT_AUTH_REDIRECT,
  consumeAuthRedirect,
  rememberAuthRedirect,
  safeAuthRedirect,
} from '@/lib/authRedirect'

describe('authRedirect', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('sends signed-in users to the craftroom by default', () => {
    expect(DEFAULT_AUTH_REDIRECT).toBe('/craftroom')
    expect(safeAuthRedirect(null)).toBe('/craftroom')
    expect(safeAuthRedirect('')).toBe('/craftroom')
    expect(consumeAuthRedirect()).toBe('/craftroom')
  })

  it('rejects external or protocol-relative redirects', () => {
    expect(safeAuthRedirect('https://evil.example')).toBe('/craftroom')
    expect(safeAuthRedirect('//evil.example')).toBe('/craftroom')
  })

  it('remembers an in-app redirect and consumes it once', () => {
    rememberAuthRedirect('/craftroom?id=abc')

    expect(consumeAuthRedirect()).toBe('/craftroom?id=abc')
    expect(consumeAuthRedirect()).toBe('/craftroom')
  })

  it('does not store the default redirect', () => {
    rememberAuthRedirect('/craftroom')

    expect(sessionStorage.length).toBe(0)
    expect(consumeAuthRedirect()).toBe('/craftroom')
  })
})
