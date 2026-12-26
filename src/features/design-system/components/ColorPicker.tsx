import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Pipette, X } from 'lucide-react'
import {
  colorFromHsv,
  colorToHsv,
  formatColorValue,
  parseColorValue,
  type ColorFormat,
  type HsvValues,
} from '@/lib/palette/color-format'
import { normalizeHex } from '@/lib/palette/palette'
import { ICON_BUTTON_CLASS } from '@/features/design-system/components/ui'

const FORMATS: { value: ColorFormat; label: string }[] = [
  { value: 'hex', label: 'Hex' },
  { value: 'rgb', label: 'RGB' },
  { value: 'hsl', label: 'HSL' },
  { value: 'oklch', label: 'OKLCH' },
]
const FALLBACK_COLOR = '#28231E'
const POPUP_WIDTH = 286
const POPUP_HEIGHT = 390

interface EyeDropperInstance {
  open: () => Promise<{ sRGBHex: string }>
}
type EyeDropperWindow = Window & { EyeDropper?: new () => EyeDropperInstance }

interface Position {
  left: number
  top: number
}

interface ColorPickerProps {
  color: string
  readOnly: boolean
  onChange: (color: string) => void
  label?: string
  size?: 'sm' | 'lg'
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function ColorPicker({ color, readOnly, onChange, label = 'Automatic', size = 'lg' }: ColorPickerProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popupRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<Position | null>(null)
  const swatch = normalizeHex(color) ?? FALLBACK_COLOR

  useEffect(() => {
    if (!open || readOnly) return

    const handlePointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target as Node
      if (popupRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      setOpen(false)
    }
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown, true)
    document.addEventListener('keydown', handleKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true)
      document.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [open, readOnly])

  useLayoutEffect(() => {
    if (!open) return

    const update = () => {
      const trigger = triggerRef.current?.getBoundingClientRect()
      if (!trigger) return
      const popup = popupRef.current?.getBoundingClientRect()
      const width = popup?.width || POPUP_WIDTH
      const height = popup?.height || POPUP_HEIGHT
      const margin = 8
      const gap = 8

      const right = trigger.right + gap
      const left = right + width <= window.innerWidth - margin ? right : trigger.left - width - gap
      const next = {
        left: Math.round(clamp(left, margin, Math.max(margin, window.innerWidth - width - margin))),
        top: Math.round(
          clamp(trigger.top - 4, margin, Math.max(margin, window.innerHeight - height - margin)),
        ),
      }
      setPosition((current) =>
        current?.left === next.left && current?.top === next.top ? current : next,
      )
    }

    update()
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    popupRef.current?.querySelector<HTMLElement>('[data-color-saturation]')?.focus()
  }, [open])

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        onClick={() => {
          if (open) {
            setOpen(false)
            return
          }
          setPosition(null)
          setOpen(true)
        }}
        disabled={readOnly}
        aria-label={`Pick ${label.toLowerCase()} color`}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`design-color-well ${size === 'sm' ? 'design-color-well--sm' : ''}`}
      >
        <span className="design-color-well__chip" style={{ backgroundColor: swatch }} aria-hidden="true" />
      </button>

      {open &&
        !readOnly &&
        createPortal(
          <ColorPickerPopover
            color={swatch}
            label={label}
            onChange={onChange}
            onClose={() => {
              setOpen(false)
              triggerRef.current?.focus()
            }}
            popupRef={popupRef}
            position={position}
          />,
          document.body,
        )}
    </>
  )
}

interface ColorPickerPopoverProps {
  color: string
  label: string
  onChange: (color: string) => void
  onClose: () => void
  popupRef: RefObject<HTMLDivElement | null>
  position: Position | null
}

function ColorPickerPopover({ color, label, onChange, onClose, popupRef, position }: ColorPickerPopoverProps) {
  const hsv = colorToHsv(color)
  const [storedHue, setStoredHue] = useState<number | null>(null)
  const [format, setFormat] = useState<ColorFormat>('hex')
  const [draft, setDraft] = useState<{ value: string; source: string } | null>(null)
  const [sampling, setSampling] = useState(false)
  const EyeDropperCtor = typeof window === 'undefined' ? undefined : (window as EyeDropperWindow).EyeDropper
  // Saturated colors derive their hue directly from the color. Grays keep the last hue
  // so the hue slider stays usable instead of collapsing to red.
  const hue = hsv.s > 0.001 ? hsv.h : (storedHue ?? hsv.h)

  const commitHsv = useCallback(
    (values: HsvValues) => {
      onChange(colorFromHsv(values))
    },
    [onChange],
  )

  const updateFromPointer = (clientX: number, clientY: number, element: HTMLElement) => {
    const rect = element.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const s = clamp((clientX - rect.left) / rect.width, 0, 1)
    if (s <= 0.001) setStoredHue(hue)
    commitHsv({
      h: hue,
      s,
      v: clamp(1 - (clientY - rect.top) / rect.height, 0, 1),
    })
  }

  const handleSaturationPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    updateFromPointer(event.clientX, event.clientY, event.currentTarget)
  }

  const handleSaturationPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    updateFromPointer(event.clientX, event.clientY, event.currentTarget)
  }

  const handleSaturationPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    event.currentTarget.releasePointerCapture(event.pointerId)
  }

  const handleSaturationKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.1 : 0.01
    let { s, v } = hsv
    switch (event.key) {
      case 'ArrowLeft':
        s -= step
        break
      case 'ArrowRight':
        s += step
        break
      case 'ArrowDown':
        v -= step
        break
      case 'ArrowUp':
        v += step
        break
      case 'Home':
        s = 0
        break
      case 'End':
        s = 1
        break
      default:
        return
    }
    event.preventDefault()
    const nextS = clamp(s, 0, 1)
    if (nextS <= 0.001) setStoredHue(hue)
    commitHsv({ h: hue, s: nextS, v: clamp(v, 0, 1) })
  }

  const handleHueChange = (raw: number) => {
    setStoredHue(raw)
    commitHsv({
      h: raw,
      s: hsv.s > 0.001 ? hsv.s : 1,
      v: hsv.v > 0.001 ? hsv.v : 1,
    })
  }

  const sampleEyeDropper = async () => {
    if (!EyeDropperCtor) return
    try {
      setSampling(true)
      const result = await new EyeDropperCtor().open()
      const normalized = normalizeHex(result.sRGBHex)
      if (normalized) {
        if (colorToHsv(normalized).s <= 0.001) setStoredHue(hue)
        onChange(normalized)
      }
    } catch {
      // The browser cancels the eyedropper when the user presses Escape.
    } finally {
      setSampling(false)
    }
  }

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const next = (index + (event.key === 'ArrowRight' ? 1 : FORMATS.length - 1)) % FORMATS.length
    setFormat(FORMATS[next].value)
    setDraft(null)
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
  }

  const canonical = formatColorValue(color, format)
  const displayValue = draft?.source === color ? draft.value : canonical

  return (
    <div
      ref={popupRef}
      role="dialog"
      aria-label={`${label} picker`}
      className="design-editor design-color-popover"
      style={{
        left: position?.left ?? 0,
        top: position?.top ?? 0,
        visibility: position ? 'visible' : 'hidden',
      }}
    >
      <div className="design-color-popover__header">
        <span className="design-color-popover__preview" style={{ backgroundColor: color }} aria-hidden="true" />
        <span className="design-color-popover__title">
          <span className="design-field__label">{label}</span>
          <span className="design-mono design-color-popover__hex">{formatColorValue(color, 'hex')}</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close color picker"
          className={`${ICON_BUTTON_CLASS} design-color-popover__close`}
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="design-color-popover__body">
        <div
          data-color-saturation=""
          role="group"
          tabIndex={0}
          aria-label={`Saturation ${Math.round(hsv.s * 100)} percent, brightness ${Math.round(hsv.v * 100)} percent`}
          aria-describedby="design-color-sv-help"
          onPointerDown={handleSaturationPointerDown}
          onPointerMove={handleSaturationPointerMove}
          onPointerUp={handleSaturationPointerUp}
          onPointerCancel={handleSaturationPointerUp}
          onKeyDown={handleSaturationKeyDown}
          className="design-color-sv"
          style={{ backgroundColor: `hsl(${hue}, 100%, 50%)` }}
        >
          <span className="design-color-sv__white" aria-hidden="true" />
          <span className="design-color-sv__black" aria-hidden="true" />
          <span
            className="design-color-sv__cursor"
            style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }}
            aria-hidden="true"
          />
          <span id="design-color-sv-help" className="sr-only">
            Drag to pick a color, or use arrow keys. Hold Shift for larger steps.
          </span>
        </div>

        <div className="design-color-controls">
          <input
            type="range"
            min={0}
            max={360}
            step={1}
            value={Math.round(hue)}
            onChange={(event) => handleHueChange(Number(event.target.value))}
            aria-label="Hue"
            data-color-slider=""
            data-color-hue=""
            className="design-color-hue"
          />
          <button
            type="button"
            onClick={sampleEyeDropper}
            disabled={!EyeDropperCtor || sampling}
            aria-label="Sample a color from the screen"
            title={EyeDropperCtor ? 'Sample a color from the screen' : 'Eyedropper not supported in this browser'}
            className={`${ICON_BUTTON_CLASS} design-color-eyedropper`}
          >
            <Pipette className="size-3.5" aria-hidden="true" />
          </button>
        </div>

        <div>
          <div className="design-color-formats" role="tablist" aria-label="Color value format">
            {FORMATS.map(({ value, label }, index) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={format === value}
                tabIndex={format === value ? 0 : -1}
                onClick={() => {
                  setFormat(value)
                  setDraft(null)
                }}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`design-color-format ${format === value ? 'is-active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="design-field design-color-value">
            <label className="design-field__label" htmlFor="design-color-value-input">
              {format === 'hex' ? 'HEX' : format.toUpperCase()} value
            </label>
            <input
              id="design-color-value-input"
              value={displayValue}
              onChange={(event) => {
                const value = event.target.value
                const parsed = parseColorValue(value, format)
                setDraft({ value, source: parsed ?? color })
                if (parsed) {
                  if (colorToHsv(parsed).s <= 0.001) setStoredHue(hue)
                  onChange(parsed)
                }
              }}
              onBlur={() => setDraft(null)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.currentTarget.blur()
              }}
              spellCheck={false}
              autoComplete="off"
              aria-label={`${label} ${format} value`}
              className="design-mono design-input design-color-value__input"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
