import { X } from 'lucide-react'
import { startFigmaLogin, startGoogleLogin } from '@/lib/api'

interface LoginPromptProps {
  message: string
  onClose: () => void
  onContinue: () => void
}

const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
    <path
      fill="#FFC107"
      d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z"
    />
    <path
      fill="#FF3D00"
      d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
    />
    <path
      fill="#4CAF50"
      d="M24 44c5.2 0 10-2 13.6-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.6 39.6 16.2 44 24 44z"
    />
    <path
      fill="#1976D2"
      d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z"
    />
  </svg>
)

const FigmaIcon = () => (
  <svg width="12" height="16" viewBox="0 0 38 57" aria-hidden="true">
    <path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" />
    <path fill="#0ACF83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" />
    <path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" />
    <path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" />
    <path fill="#A259FF" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" />
  </svg>
)

export function LoginPrompt({ message, onClose, onContinue }: LoginPromptProps) {
  const continueWith = (provider: 'google' | 'figma') => {
    onContinue()
    if (provider === 'google') startGoogleLogin()
    else startFigmaLogin()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--neutral-background)]/80 p-4 backdrop-blur-sm" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="builder-login-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-[24px] border border-[var(--neutral-border)] bg-[var(--neutral-white)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="builder-login-title" className="text-base font-semibold text-[var(--heading-primary)]">Sign in to continue</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-[var(--body-tertiary)] hover:text-[var(--heading-primary)]">
            <X className="size-4" />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[var(--body-primary)]">{message}</p>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => continueWith('google')}
            className="btn-3d inline-flex w-full items-center justify-center gap-3 px-5 py-3 text-sm"
          >
            <GoogleIcon />
            Continue with Google
          </button>
          <button
            type="button"
            onClick={() => continueWith('figma')}
            className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-[var(--divider)] bg-[var(--neutral-surface-secondary)] px-5 py-3 text-sm font-semibold text-[var(--heading-primary)] transition hover:border-[var(--neutral-border-strong)] hover:bg-[var(--bg-hover)]"
          >
            <FigmaIcon />
            Continue with Figma
          </button>
        </div>
      </div>
    </div>
  )
}
