import { Blend, CaseSensitive, Component, Layers3, LayoutGrid, Palette, Shapes } from 'lucide-react'

export type CraftroomStudio = 'color' | 'gradient' | 'typography' | 'layout' | 'effects' | 'components' | 'icons'

const OPTIONS: { id: CraftroomStudio; label: string; description: string; icon: typeof Palette }[] = [
  { id: 'color', label: 'Color Studio', description: 'Build a color system', icon: Palette },
  { id: 'gradient', label: 'Gradient Studio', description: 'Create and edit gradients', icon: Blend },
  { id: 'typography', label: 'Typography Studio', description: 'Set type, scale, and rhythm', icon: CaseSensitive },
  { id: 'layout', label: 'Layout Studio', description: 'Build spacing, grids, and layouts', icon: LayoutGrid },
  { id: 'effects', label: 'Effect Studio', description: 'Shape surfaces, shadows, and glass', icon: Layers3 },
  { id: 'components', label: 'Component Studio', description: 'Build token-driven UI components', icon: Component },
  { id: 'icons', label: 'Icon Studio', description: 'Find, tune, and export SVG icons', icon: Shapes },
]

export function CraftroomSideNav({
  activeStudio,
  onSelect,
}: {
  activeStudio: CraftroomStudio
  onSelect: (studio: CraftroomStudio) => void
}) {
  return (
    <aside className="flex shrink-0 flex-col border-b border-white/10 bg-[#0b0b0b] lg:h-full lg:w-[224px] lg:border-r lg:border-b-0">
      <div className="hidden border-b border-white/8 px-5 py-5 lg:block">
        <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/35">Designers Room</div>
        <div className="mt-1 text-sm font-medium text-white">Craftroom</div>
      </div>
      <nav aria-label="Craftroom studios" className="flex gap-2 overflow-x-auto p-2 lg:flex-col lg:gap-1 lg:overflow-visible lg:p-3">
        {OPTIONS.map(({ id, label, description, icon: Icon }) => {
          const selected = activeStudio === id
          return (
            <button
              key={id}
              type="button"
              aria-current={selected ? 'page' : undefined}
              onClick={() => onSelect(id)}
              className={`flex min-w-max flex-1 items-center gap-2 rounded-xl border px-3 py-2 text-left transition lg:flex-none lg:gap-3 lg:px-3 lg:py-3 ${selected ? 'border-white/12 bg-white/[0.08] text-white' : 'border-transparent text-white/50 hover:border-white/8 hover:bg-white/[0.04] hover:text-white/85'}`}
            >
              <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${selected ? 'bg-white text-black' : 'bg-white/[0.06] text-white/55'}`}>
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium">{label}</span>
                <span className={`hidden pt-1 text-[10px] lg:block ${selected ? 'text-white/45' : 'text-white/30'}`}>{description}</span>
              </span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
