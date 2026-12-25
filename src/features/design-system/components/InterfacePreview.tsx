import { useColorStore } from '@/features/design-system/state/useColorStore'
import { readableTextColor } from '@/lib/palette/palette'

export function InterfacePreview() {
  const primary = useColorStore((state) => state.primary)
  const pillText = readableTextColor(primary)

  return (
    <section className="mt-4 rounded-2xl border border-white/10 bg-black/15 p-3 sm:p-4">
      <span
        data-testid="primary-pill"
        className="inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold"
        style={{ background: primary, color: pillText }}
      >
        Primary · {primary}
      </span>
    </section>
  )
}
