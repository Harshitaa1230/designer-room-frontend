const AUTH_REDIRECT_KEY = 'designers-room-auth-redirect'

// Signed-in users land on their saved palettes. This is the personalized home
// for the account, so it is also the fallback after an interrupted redirect.
export const DEFAULT_AUTH_REDIRECT = '/design-systems'

export function safeAuthRedirect(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return DEFAULT_AUTH_REDIRECT
  }
  return value
}

export function rememberAuthRedirect(value: string | null | undefined): void {
  const redirect = safeAuthRedirect(value)
  if (redirect !== DEFAULT_AUTH_REDIRECT) {
    sessionStorage.setItem(AUTH_REDIRECT_KEY, redirect)
  }
}

export function consumeAuthRedirect(): string {
  const redirect = safeAuthRedirect(sessionStorage.getItem(AUTH_REDIRECT_KEY))
  sessionStorage.removeItem(AUTH_REDIRECT_KEY)
  return redirect
}
