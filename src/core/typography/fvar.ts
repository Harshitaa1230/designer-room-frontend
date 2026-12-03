import type { FontAxis } from './types'

function fixed1616(view: DataView, offset: number): number {
  return view.getInt32(offset) / 65536
}

/** Read OpenType fvar axis records from an ArrayBuffer. No font bytes leave the browser. */
export function readFvarAxes(buffer: ArrayBuffer): FontAxis[] {
  const view = new DataView(buffer)
  if (view.byteLength < 12) return []
  const tableCount = view.getUint16(4)
  let fvarOffset = -1
  let fvarLength = 0

  for (let index = 0; index < tableCount; index += 1) {
    const record = 12 + index * 16
    if (record + 16 > view.byteLength) return []
    const tag = String.fromCharCode(view.getUint8(record), view.getUint8(record + 1), view.getUint8(record + 2), view.getUint8(record + 3))
    if (tag === 'fvar') {
      fvarOffset = view.getUint32(record + 8)
      fvarLength = view.getUint32(record + 12)
      break
    }
  }
  if (fvarOffset < 0 || fvarOffset + fvarLength > view.byteLength || fvarLength < 16) return []

  const axesOffset = view.getUint16(fvarOffset + 4)
  const axisCount = view.getUint16(fvarOffset + 8)
  const axisSize = view.getUint16(fvarOffset + 10)
  if (axisSize < 20 || axesOffset + axisCount * axisSize > fvarLength) return []

  const axes: FontAxis[] = []
  for (let index = 0; index < axisCount; index += 1) {
    const offset = fvarOffset + axesOffset + index * axisSize
    const tag = String.fromCharCode(view.getUint8(offset), view.getUint8(offset + 1), view.getUint8(offset + 2), view.getUint8(offset + 3))
    const min = fixed1616(view, offset + 4)
    const defaultValue = fixed1616(view, offset + 8)
    const max = fixed1616(view, offset + 12)
    if (![min, defaultValue, max].every(Number.isFinite) || max < min) continue
    axes.push({ tag, name: tag, min, default: Math.min(max, Math.max(min, defaultValue)), max })
  }
  return axes
}

export function clampAxisValue(axis: FontAxis, value: number): number {
  return Math.min(axis.max, Math.max(axis.min, Number.isFinite(value) ? value : axis.default))
}
