import { SAMPLE_PRIMARY } from '@/features/design-system/mock'

export function ColorPicker({
  color = SAMPLE_PRIMARY,
  label = 'Automatic',
  size = 'lg',
}: {
  color?: string
  label?: string
  size?: 'sm' | 'lg'
} = {}) {
  return (
    <button
      type="button"
      disabled
      aria-label={`Pick ${label.toLowerCase()} color`}
      className={`design-color-well ${size === 'sm' ? 'design-color-well--sm' : ''}`}
    >
      <span className="design-color-well__chip" style={{ backgroundColor: color }} aria-hidden="true" />
    </button>
  )
}
