import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { restoreSession } from '@/lib/api'
import { consumeAuthRedirect } from '@/lib/authRedirect'
import { trackEvent } from '@/lib/analytics'
import { FullScreenLoader } from '@/components/LoadingState'

export function AuthCallbackPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const provider = searchParams.get('provider') === 'figma' ? 'figma' : 'google'

  useEffect(() => {
    // restoreSession is single-flight: SessionLoader on boot shares this call,
    // so the refresh cookie is exchanged exactly once per page load.
    void (async () => {
      const ok = await restoreSession()
      if (ok) {
        trackEvent('login', { method: provider })
        navigate(consumeAuthRedirect(), { replace: true })
      } else {
        navigate('/login?error=session-expired', { replace: true })
      }
    })()
  }, [navigate, provider])

  return <FullScreenLoader label="Completing sign-in…" />
}
