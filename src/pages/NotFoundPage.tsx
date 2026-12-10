import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--neutral-background)] px-5 text-center text-[var(--heading-primary)]">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-[var(--body-primary)]">Page not found.</p>
      <Link
        to="/"
        className="font-medium text-[var(--interactive-link)] underline underline-offset-4 hover:text-[var(--btn-primary-bg-hover)]"
      >
        Back home
      </Link>
    </section>
  )
}
