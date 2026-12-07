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

  it('sends signed-in users to the saved-palette dashboard by default', () => {
    expect(DEFAULT_AUTH_REDIRECT).toBe('/design-systems')
    expect(safeAuthRedirect(null)).toBe('/design-systems')
    expect(safeAuthRedirect('')).toBe('/design-systems')
    expect(consumeAuthRedirect()).toBe('/design-systems')
  })

  it('rejects external or protocol-relative redirects', () => {
    expect(safeAuthRedirect('https://evil.example')).toBe('/design-systems')
    expect(safeAuthRedirect('//evil.example')).toBe('/design-systems')
  })

  it('remembers an in-app redirect and consumes it once', () => {
    rememberAuthRedirect('/craftroom?id=abc')

    expect(consumeAuthRedirect()).toBe('/craftroom?id=abc')
    expect(consumeAuthRedirect()).toBe('/design-systems')
  })

  it('does not store the default redirect', () => {
    rememberAuthRedirect('/design-systems')

    expect(sessionStorage.length).toBe(0)
    expect(consumeAuthRedirect()).toBe('/design-systems')
  })
})
