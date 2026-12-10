import { useRef } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { toCSS } from '@/core/gradient'
import type { Gradient } from '@/core/gradient'
import { useGradientStore } from '@/features/gradient/state/useGradientStore'

export function GradientBar({ gradient }: { gradient: Gradient }) {
  const barRef = useRef<HTMLDivElement>(null)
  const selectStop = useGradientStore((state) => state.selectStop)
  const addStop = useGradientStore((state) => state.addStop)
  const removeStop = useGradientStore((state) => state.removeStop)
  const updateStop = useGradientStore((state) => state.updateStop)
  const beginInteraction = useGradientStore((state) => state.beginInteraction)
  const previewStopPosition = useGradientStore((state) => state.previewStopPosition)
  const endInteraction = useGradientStore((state) => state.endInteraction)
  const cancelInteraction = useGradientStore((state) => state.cancelInteraction)
  const selectedStopId = useGradientStore((state) => state.selectedStopId)

  const positionAt = (clientX: number) => {
    const rect = barRef.current?.getBoundingClientRect()
    return rect?.width ? Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)) : 50
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, id: string, position: number) => {
    const delta = event.shiftKey ? 5 : 1
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      updateStop(id, { position: position + (event.key === 'ArrowRight' ? delta : -delta) })
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault()
      removeStop(id)
    }
  }

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>, id: string, locked: boolean) => {
    event.preventDefault()
    event.stopPropagation()
    selectStop(id)
    if (locked) return
    beginInteraction()
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>, id: string) => {
    if (event.buttons === 0 && event.pointerType !== 'touch') return
    previewStopPosition(id, positionAt(event.clientX))
  }

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>, id: string) => {
    const rect = barRef.current?.getBoundingClientRect()
    if (rect && (event.clientY < rect.top - 28 || event.clientY > rect.bottom + 28)) {
      cancelInteraction()
      removeStop(id)
      return
    }
    endInteraction()
  }

  return (
    <div className="w-full">
      <div
        ref={barRef}
        role="group"
        aria-label="Gradient stops. Click the bar to add a stop. Use arrow keys to move a selected stop."
        onClick={(event) => addStop(positionAt(event.clientX))}
        className="relative my-8 h-12 cursor-crosshair rounded-xl border border-white/10 bg-[var(--neutral-deep-black)] shadow-inner sm:h-14"
      >
        <style>{`.gradient-stop-track { ${toCSS(gradient)} }`}</style>
        <div
          aria-hidden="true"
          className="gradient-stop-track absolute inset-1 rounded-lg"
        />
        {gradient.stops.map((stop) => (
          <button
            key={stop.id}
            type="button"
            role="slider"
            aria-label={`${stop.token ?? 'Gradient'} stop ${Math.round(stop.position)} percent`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(stop.position)}
            aria-pressed={selectedStopId === stop.id}
            onClick={(event) => {
              event.stopPropagation()
              selectStop(stop.id)
            }}
            onKeyDown={(event) => handleKeyDown(event, stop.id, stop.position)}
            onPointerDown={(event) => handlePointerDown(event, stop.id, Boolean(stop.locked))}
            onPointerMove={(event) => handlePointerMove(event, stop.id)}
            onPointerUp={(event) => handlePointerUp(event, stop.id)}
            onPointerCancel={() => cancelInteraction()}
            className={`absolute top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 touch-none rounded-full border-[3px] shadow-lg outline-none transition-[scale,box-shadow] hover:scale-110 focus-visible:ring-2 focus-visible:ring-white ${selectedStopId === stop.id ? 'z-10 scale-110 border-white ring-2 ring-black/50' : 'border-white/80'} ${stop.locked ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`}
            style={{ left: `${stop.position}%`, backgroundColor: stop.color }}
          />
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px] text-[var(--body-tertiary)]">
        <span>{gradient.stops.length} stops</span>
        <span>Click to add · drag outside to delete · arrow keys to nudge</span>
      </div>
    </div>
  )
}
