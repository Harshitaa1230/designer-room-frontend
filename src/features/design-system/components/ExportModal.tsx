import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check, Copy, Download, X } from 'lucide-react'
import { exportPalette, generatePalette, readableTextColor, SCALE_ROLES, SEMANTIC_NAMES, type EngineExportFormat, type PaletteConfig } from '@dr/color-engine'
import {
  EXPORT_FORMATS,
  EXPORT_LABELS,
  designSystemError,
  exportDesignSystem,
  type ExportFormat,
} from '@/features/design-system/api/designSystems'
import { Spinner } from '@/components/LoadingState'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'
import type { PreviewMode } from '@/features/design-system/state/usePaletteStore'
import navbarLogo from '@/assets/logo.svg?raw'

interface ExportModalProps {
  open: boolean
  systemId: string | null
  allowRemoteExports: boolean
  config: PaletteConfig
  name: string
  mode: PreviewMode
  initialFormat?: ExportFormat
  onClose: () => void
}

const LOCAL_EXPORT_FORMATS: ExportFormat[] = ['css', 'tailwind-v4', 'dtcg', 'figma', 'png']
const WATERMARK_TEXT = 'made with'

function themedLogoSvg(color: string): string {
  return navbarLogo.replaceAll('fill="white"', `fill="${color}"`)
}

function inlineLogoContents(color: string): string {
  return themedLogoSvg(color).replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
}

function filenameFor(name: string, format: ExportFormat): string {
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'palette'
  const extension = format === 'dtcg' || format === 'figma' ? 'json' : format
  return `${slug}.${extension}`
}

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[character]!)
}

function colorRows(config: PaletteConfig, palette: ReturnType<typeof generatePalette>) {
  const roles = SCALE_ROLES.map((role) => {
    const base = role === 'neutral'
      ? config.overrides['neutral.base'] ?? palette.neutral[500]
      : config.overrides[`${role}.base`] ?? config.baseColors[role] ?? palette[role][500]
    return { label: role[0].toUpperCase() + role.slice(1), value: base, token: `${role}.base` }
  })
  const semantic = SEMANTIC_NAMES.map((name) => config.overrides[`semantic.${name}.base`] ?? palette.semantic[name])
  return [...roles, { label: 'Semantic', value: semantic[0], token: 'SUCCESS / WARNING / ERROR / INFO', semantic }]
}

async function createPalettePng(config: PaletteConfig, name: string, mode: PreviewMode): Promise<Blob> {
  const palette = generatePalette(config, 0, mode)
  const rows = colorRows(config, palette)
  const width = 1200
  const rowHeight = 144
  const overlap = 24
  const top = 64
  const listHeight = rowHeight * rows.length - overlap * (rows.length - 1)
  const height = top + listHeight + 170
  const stops = rows.flatMap((row) => 'semantic' in row ? row.semantic : [row.value])
  const bars = rows.map((row, index) => {
    const y = top + index * (rowHeight - overlap)
    const fill = 'semantic' in row
      ? `url(#semantic-${index})`
      : row.value
    const labelColor = readableTextColor(row.value, '#ffffff', '#000000')
    const gradient = 'semantic' in row
      ? `<linearGradient id="semantic-${index}" x1="0" x2="1">${row.semantic.map((color, stop) => `<stop offset="${(stop / (row.semantic.length - 1)) * 100}%" stop-color="${escapeXml(color)}"/>`).join('')}</linearGradient>`
      : ''
    const detail = 'semantic' in row ? row.semantic.map((color) => color.toUpperCase()).join(' / ') : row.value.toUpperCase()
    return `${gradient}<g><rect x="70" y="${y}" width="1060" height="${rowHeight}" rx="72" fill="${fill}" stroke="#ffffff" stroke-opacity=".24"/><text x="132" y="${y + 86}" fill="${labelColor}" font-family="Inter,Arial,sans-serif" font-size="54" font-weight="650" letter-spacing="-2">${escapeXml(row.label)}</text><text x="1065" y="${y + 66}" text-anchor="end" fill="${labelColor}" font-family="monospace" font-size="18" font-weight="600">${escapeXml(detail)}</text><text x="1065" y="${y + 96}" text-anchor="end" fill="${labelColor}" fill-opacity=".72" font-family="Arial,sans-serif" font-size="13" letter-spacing="2">${escapeXml(row.token.toUpperCase())}</text></g>`
  }).join('')
  const gradientStops = stops.map((color, index) => `<stop offset="${(index / Math.max(1, stops.length - 1)) * 100}%" stop-color="${escapeXml(color)}"/>`).join('')
  const watermarkLogo = inlineLogoContents(palette.neutral[700])
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="palette-gradient" x1="0" x2="1">${gradientStops}</linearGradient></defs><rect width="100%" height="100%" fill="${escapeXml(palette.neutral[50])}"/><text x="70" y="42" fill="${escapeXml(palette.neutral[800])}" font-family="Arial,sans-serif" font-size="18" font-weight="600">${escapeXml(name)}</text>${bars}<rect x="70" y="${top + listHeight + 26}" width="1060" height="58" rx="29" fill="url(#palette-gradient)"/><text x="600" y="${top + listHeight + 62}" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-size="13" font-weight="700" letter-spacing="8">G R A D I E N T</text><text x="493" y="${height - 37}" text-anchor="end" fill="${escapeXml(palette.neutral[700])}" font-family="Arial,sans-serif" font-size="17" letter-spacing="1">${WATERMARK_TEXT}</text><svg x="510" y="${height - 58}" width="190" height="34" viewBox="0 0 1985 347">${watermarkLogo}</svg></svg>`
  const imageUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const image = new Image()
    image.src = imageUrl
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('PNG export is not available in this browser.')
    context.drawImage(image, 0, 0)
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((output) => output ? resolve(output) : reject(new Error('Could not create the PNG export.')), 'image/png'))
    return blob
  } finally {
    URL.revokeObjectURL(imageUrl)
  }
}

export function ExportModal({ open, systemId, allowRemoteExports, config, name, mode, initialFormat = 'css', onClose }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>(initialFormat)
  const [copied, setCopied] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const canExportBinary = allowRemoteExports && Boolean(systemId)
  const availableFormats: ExportFormat[] = canExportBinary ? EXPORT_FORMATS : LOCAL_EXPORT_FORMATS
  const activeFormat = availableFormats.includes(format as never) ? format : 'css'
  const isPng = activeFormat === 'png'
  const isPdf = activeFormat === 'pdf'
  const isBinaryFormat = isPng || isPdf

  useEffect(() => {
    if (open) closeRef.current?.focus()
  }, [open])

  const query = useQuery({
    queryKey: ['design-system-export', systemId, activeFormat, config, name, mode],
    queryFn: () => isPng
      ? createPalettePng(config, name, mode).then((content) => ({ format: 'png' as const, filename: filenameFor(name, 'png'), content }))
      : exportDesignSystem(systemId!, 'pdf'),
    enabled: open && (isPng || (isPdf && canExportBinary)),
    retry: false,
  })

  const localResult = useMemo(() => {
    if (isBinaryFormat) return null
    const palette = generatePalette(config)
    const content = exportPalette(palette, activeFormat as EngineExportFormat)
    const figmaDocument = activeFormat === 'figma'
      ? { ...JSON.parse(content), watermark: { text: WATERMARK_TEXT, logoSvg: themedLogoSvg(palette.neutral[700]) } }
      : null
    return {
      format: activeFormat,
      filename: filenameFor(name, activeFormat),
      content: figmaDocument ? JSON.stringify(figmaDocument, null, 2) : content,
    }
  }, [activeFormat, config, isBinaryFormat, name])

  if (!open) return null

  const result = isBinaryFormat ? query.data : localResult

  const copy = async () => {
    if (!result || typeof result.content !== 'string') return
    await navigator.clipboard.writeText(result.content)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  const download = () => {
    if (!result) return
    const blob = result.content instanceof Blob ? result.content : new Blob([result.content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = result.filename
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-page)]/80 p-4 backdrop-blur-sm" role="presentation" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-title"
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] border border-[var(--border-card)] bg-[var(--bg-card)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-card)] px-5 py-4">
          <div>
            <h2 id="export-title" className="text-sm font-semibold text-[var(--text-primary)]">Export palette</h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">Preview a format, then copy or download it.</p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close export" className="rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]">
            <X className="size-4" />
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto border-b border-[var(--border-card)] px-5 py-3">
          {availableFormats.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFormat(item as ExportFormat)}
              aria-pressed={activeFormat === item}
              className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                activeFormat === item
                  ? 'border-[var(--border-accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-body)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {EXPORT_LABELS[item]}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 p-5">
          {isBinaryFormat && query.isPending ? (
            <div className="flex items-center gap-2 py-12 text-sm text-[var(--text-muted)]"><Spinner /> Preparing export…</div>
          ) : isBinaryFormat && query.isError ? (
            <p role="alert" className="rounded-xl border border-[var(--border-accent)] bg-[var(--accent-soft)] px-4 py-3 text-sm text-[var(--accent-text)]">
              {designSystemError(query.error, 'Could not export this palette.')}
            </p>
          ) : isPng ? (
            <div className="flex h-80 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-6 text-center text-sm text-[var(--text-muted)]">
              PNG preview includes your palette and the “{WATERMARK_TEXT}” watermark with the Designers Room logo.
            </div>
          ) : result && typeof result.content === 'string' ? (
            <pre className="h-80 overflow-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4 font-mono text-[11px] leading-relaxed text-[var(--text-body)]">
              {result.content}
            </pre>
          ) : result ? (
            <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-4 py-6 text-sm text-[var(--text-body)]">
              {result.filename} is ready to download.
            </p>
          ) : null}
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--border-card)] px-5 py-4">
          <button type="button" onClick={onClose} className={SUBTLE_BUTTON_CLASS}>Close</button>
          <button type="button" onClick={() => void copy()} disabled={!result || typeof result.content !== 'string'} className={SUBTLE_BUTTON_CLASS}>
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button type="button" onClick={download} disabled={!result} className="btn-3d inline-flex items-center gap-2 px-4 py-2 text-xs">
            <Download className="size-3.5" />
            Download
          </button>
        </div>
      </div>
    </div>
  )
}
