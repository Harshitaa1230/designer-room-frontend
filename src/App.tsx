import { Outlet } from 'react-router-dom'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--neutral-background)] text-[var(--heading-primary)] transition-colors duration-300">
      <Navbar />

      <main className="w-full flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
