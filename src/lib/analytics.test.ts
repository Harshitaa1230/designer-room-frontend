import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const posthogMock = vi.hoisted(() => ({
  init: vi.fn(),
  capture: vi.fn(),
  identify: vi.fn(),
  reset: vi.fn(),
}))

vi.mock('posthog-js', () => ({ default: posthogMock }))

describe('analytics PostHog wiring', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('VITE_ANALYTICS_ENABLED', 'true')
    vi.stubEnv('VITE_POSTHOG_KEY', 'phc_test_key')
    vi.stubEnv('VITE_POSTHOG_HOST', 'https://us.i.posthog.com')
    posthogMock.init.mockReset()
    posthogMock.capture.mockReset()
    posthogMock.identify.mockReset()
    posthogMock.reset.mockReset()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('initializes PostHog with the expected options', async () => {
    const analytics = await import('@/lib/analytics')
    analytics.initAnalytics()
    await vi.waitFor(() => expect(posthogMock.init).toHaveBeenCalledTimes(1))

    expect(analytics.isAnalyticsAvailable()).toBe(true)
    expect(posthogMock.init).toHaveBeenCalledWith(
      'phc_test_key',
      expect.objectContaining({
        api_host: 'https://us.i.posthog.com',
        capture_pageview: false,
        autocapture: true,
      }),
    )
  })

  it('sends pageviews and custom events', async () => {
    const analytics = await import('@/lib/analytics')
    analytics.initAnalytics()
    analytics.trackPageView({ pathname: '/craftroom', search: '?studio=gradient' })
    analytics.trackEvent('login', { method: 'google' })

    await vi.waitFor(() => {
      expect(posthogMock.capture).toHaveBeenCalledWith(
        '$pageview',
        expect.objectContaining({
          path: '/craftroom?studio=gradient',
        }),
      )
      expect(posthogMock.capture).toHaveBeenCalledWith('login', { method: 'google' })
    })
  })
})
