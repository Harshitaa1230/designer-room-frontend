import { X } from 'lucide-react'
import { startGoogleLogin } from '@/lib/api'

interface LoginPromptProps {
  message: string
  onClose: () => void
  onContinue: () => void
}

export function LoginPrompt({ message, onClose, onContinue }: LoginPromptProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-page)]/80 p-4 backdrop-blur-sm" onClick={onClose} role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="builder-login-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-sm rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="builder-login-title" className="text-base font-semibold text-[var(--text-primary)]">Sign in to continue</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
            <X className="size-4" />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-body)]">{message}</p>
        <button
          type="button"
          onClick={() => {
            onContinue()
            startGoogleLogin()
          }}
          className="btn-3d mt-5 w-full px-5 py-3 text-sm"
        >
          Continue with Google
        </button>
      </div>
    </div>
  )
}
