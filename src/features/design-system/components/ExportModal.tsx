import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Check, Columns3, Copy, Download, Rows3, X } from 'lucide-react'
import { exportPalette, generatePalette, paletteTokens, readableTextColor, SCALE_ROLES, SEMANTIC_NAMES, SHADES, type EngineExportFormat, type PaletteConfig } from '@dr/color-engine'
import {
  EXPORT_FORMATS,
  EXPORT_LABELS,
  designSystemError,
  exportDesignSystem,
  type ExportFormat,
} from '@/features/design-system/api/designSystems'
import type { DesignSystem } from '@/features/design-system/api/designSystems'
import { Spinner } from '@/components/LoadingState'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'
import type { PreviewMode } from '@/features/design-system/state/usePaletteStore'
import { resolveHarmonyConfig } from '@/features/design-system/state/harmony'
import navbarLogo from '@/assets/logo.svg?raw'

interface ExportModalProps {
  open: boolean
  systemId: string | null
  allowRemoteExports: boolean
  config: PaletteConfig
  name: string
  mode: PreviewMode
  initialFormat?: ExportFormat
  onEnsureSaved: () => Promise<DesignSystem | null>
  onClose: () => void
}

const LOCAL_EXPORT_FORMATS: ExportFormat[] = ['css', 'tailwind-v4', 'dtcg', 'figma', 'png']
const WATERMARK_TEXT = 'made with'
type PngLayout = 'stacked' | 'columns'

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

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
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

async function createPalettePng(config: PaletteConfig, name: string, mode: PreviewMode, layout: PngLayout): Promise<Blob> {
  const palette = generatePalette(config, 0, mode)
  const rows = colorRows(config, palette)
  const width = 1200
  const watermarkLogo = inlineLogoContents(palette.neutral[700])
  let widthHeight: { width: number; height: number }
  let composition: string

  if (layout === 'stacked') {
    const top = 76
    const roleHeight = 132
    const semanticHeight = 216
    const gap = 12
    const listHeight = roleHeight * SCALE_ROLES.length + semanticHeight + gap * rows.length - gap
    const footerTop = top + listHeight + 24
    widthHeight = { width, height: footerTop + 84 }
    let y = top
    const bars = rows.map((row) => {
      if ('semantic' in row) {
        const semanticColors = SEMANTIC_NAMES.map((semanticName) => ({
          name: semanticName,
          token: `semantic.${semanticName}.base`,
          value: config.overrides[`semantic.${semanticName}.base`] ?? palette.semantic[semanticName],
        }))
        const tiles = semanticColors.map((item, index) => {
          const x = 390 + index * 176
          const ink = readableTextColor(item.value, 'var(--neutral-white)', 'var(--neutral-black)')
          return `<rect x="${x}" y="${y + 24}" width="164" height="168" rx="12" fill="${escapeXml(item.value)}"/><text x="${x + 14}" y="${y + 58}" fill="${ink}" font-family="Inter,Arial,sans-serif" font-size="15" font-weight="650">${titleCase(item.name)}</text><text x="${x + 14}" y="${y + 94}" fill="${ink}" font-family="monospace" font-size="16" font-weight="650">${escapeXml(item.value.toUpperCase())}</text><text x="${x + 14}" y="${y + 124}" fill="${ink}" fill-opacity=".8" font-family="Arial,sans-serif" font-size="9" letter-spacing=".2">${escapeXml(item.token.toUpperCase())}</text>`
        }).join('')
        const block = `<rect x="70" y="${y}" width="1060" height="${semanticHeight}" rx="28" fill="var(--neutral-background)" stroke="var(--neutral-border)"/><text x="132" y="${y + 102}" fill="var(--heading-primary)" font-family="Inter,Arial,sans-serif" font-size="36" font-weight="650" letter-spacing="-1">Semantic</text>${tiles}`
        y += semanticHeight + gap
        return block
      }
      const color = row.value
      const ink = readableTextColor(color, 'var(--neutral-white)', 'var(--neutral-black)')
      const block = `<rect x="70" y="${y}" width="1060" height="${roleHeight}" rx="28" fill="${escapeXml(color)}" stroke="var(--neutral-white)" stroke-opacity=".24"/><text x="132" y="${y + 80}" fill="${ink}" font-family="Inter,Arial,sans-serif" font-size="42" font-weight="650" letter-spacing="-1.5">${escapeXml(row.label)}</text><text x="1065" y="${y + 63}" text-anchor="end" fill="${ink}" font-family="monospace" font-size="19" font-weight="650">${escapeXml(color.toUpperCase())}</text><text x="1065" y="${y + 94}" text-anchor="end" fill="${ink}" fill-opacity=".8" font-family="Arial,sans-serif" font-size="11" letter-spacing="1.4">${escapeXml(row.token.toUpperCase())}</text>`
      y += roleHeight + gap
      return block
    }).join('')
    composition = `<rect width="${width}" height="${widthHeight.height}" fill="var(--neutral-background)"/><text x="70" y="30" fill="var(--body-tertiary)" font-family="Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="2">COLOR SYSTEM</text><text x="70" y="56" fill="var(--heading-primary)" font-family="Inter,Arial,sans-serif" font-size="22" font-weight="650">${escapeXml(name)}</text>${bars}<text x="493" y="${footerTop + 48}" text-anchor="end" fill="var(--body-tertiary)" font-family="Arial,sans-serif" font-size="12" letter-spacing=".5">${WATERMARK_TEXT}</text><svg x="510" y="${footerTop + 30}" width="150" height="26" viewBox="0 0 1985 347">${watermarkLogo}</svg>`
  } else {
    const columnWidth = width / rows.length
    const headerHeight = 84
    const colorHeight = 520
    const shadeHeight = 150
    const contentHeight = colorHeight + shadeHeight
    const footerTop = headerHeight + contentHeight
    widthHeight = { width, height: footerTop + 78 }
    const columnContent = rows.map((row, index) => {
      const x = index * columnWidth
      const centerX = x + columnWidth / 2
      if ('semantic' in row) {
        return SEMANTIC_NAMES.map((semanticName, semanticIndex) => {
          const token = `semantic.${semanticName}.base`
          const value = config.overrides[token] ?? palette.semantic[semanticName]
          const textColor = readableTextColor(value, 'var(--neutral-white)', 'var(--neutral-black)')
          const bandHeight = contentHeight / SEMANTIC_NAMES.length
          const y = headerHeight + semanticIndex * bandHeight
          return `<g><rect x="${x + 2}" y="${y}" width="${columnWidth - 4}" height="${bandHeight}" fill="${escapeXml(value)}"/><text x="${x + 18}" y="${y + 49}" fill="${textColor}" font-family="Inter,Arial,sans-serif" font-size="20" font-weight="650">${titleCase(semanticName)}</text><text x="${x + 18}" y="${y + 78}" fill="${textColor}" font-family="monospace" font-size="13" font-weight="600">${escapeXml(value.toUpperCase())}</text><text x="${x + 18}" y="${y + 101}" fill="${textColor}" fill-opacity=".78" font-family="Arial,sans-serif" font-size="10" letter-spacing=".5">${escapeXml(token.toUpperCase())}</text></g>`
        }).join('')
      }

      const role = SCALE_ROLES[index]
      const color = row.value
      const labelColor = readableTextColor(color, 'var(--neutral-white)', 'var(--neutral-black)')
      const fontSize = Math.min(58, 430 / row.label.length)
      const shadeCellWidth = (columnWidth - 28) / SHADES.length
      const tonalStrip = SHADES.map((shade, shadeIndex) => {
        const shadeX = x + 14 + shadeIndex * shadeCellWidth
        const shadeColor = palette[role][shade]
        return `<rect x="${shadeX}" y="${headerHeight + colorHeight + 28}" width="${Math.max(1, shadeCellWidth - 2)}" height="48" fill="${escapeXml(shadeColor)}"/><text x="${shadeX + (shadeCellWidth - 2) / 2}" y="${headerHeight + colorHeight + 96}" text-anchor="middle" fill="${escapeXml(palette.neutral[700])}" font-family="Arial,sans-serif" font-size="9">${shade}</text>`
      }).join('')
      const labelY = headerHeight + colorHeight * 0.5
      return `<g><rect x="${x + 1}" y="${headerHeight}" width="${columnWidth - 2}" height="${colorHeight}" fill="${escapeXml(color)}"/><text x="${centerX}" y="${labelY}" text-anchor="middle" transform="rotate(-90 ${centerX} ${labelY})" fill="${labelColor}" font-family="Inter,Arial,sans-serif" font-size="${fontSize}" font-weight="650" letter-spacing="-1">${escapeXml(row.label)}</text><text x="${x + 18}" y="${headerHeight + colorHeight - 55}" fill="${labelColor}" font-family="monospace" font-size="16" font-weight="650">${escapeXml(color.toUpperCase())}</text><text x="${x + 18}" y="${headerHeight + colorHeight - 31}" fill="${labelColor}" fill-opacity=".82" font-family="Arial,sans-serif" font-size="10" letter-spacing="1">${escapeXml(row.token.toUpperCase())}</text><rect x="${x + 1}" y="${headerHeight + colorHeight}" width="${columnWidth - 2}" height="${shadeHeight}" fill="${escapeXml(palette.neutral[100])}"/>${tonalStrip}</g>`
    }).join('')
    const logoColor = palette.neutral[900]
    const footerColor = readableTextColor('var(--neutral-background)', 'var(--neutral-white)', 'var(--neutral-black)')
    composition = `<rect width="${width}" height="${widthHeight.height}" fill="var(--neutral-background)"/><rect x="0" y="0" width="${width}" height="${headerHeight}" fill="var(--neutral-background)"/><svg x="42" y="27" width="148" height="26" viewBox="0 0 1985 347">${inlineLogoContents(logoColor)}</svg><text x="${width - 40}" y="34" text-anchor="end" fill="var(--body-tertiary)" font-family="Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.5">COLOR SYSTEM</text><text x="${width - 40}" y="60" text-anchor="end" fill="var(--heading-primary)" font-family="Inter,Arial,sans-serif" font-size="20" font-weight="650">${escapeXml(name)}</text>${columnContent}<rect x="0" y="${footerTop}" width="${width}" height="78" fill="var(--neutral-background)"/><text x="${width / 2 - 62}" y="${footerTop + 45}" text-anchor="end" fill="${footerColor}" font-family="Arial,sans-serif" font-size="12" letter-spacing=".5">${WATERMARK_TEXT}</text><svg x="${width / 2 - 52}" y="${footerTop + 28}" width="120" height="21" viewBox="0 0 1985 347">${inlineLogoContents(footerColor)}</svg>`
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${widthHeight.width}" height="${widthHeight.height}" viewBox="0 0 ${widthHeight.width} ${widthHeight.height}">${composition}</svg>`
  const imageUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const image = new Image()
    image.src = imageUrl
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = widthHeight.height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('PNG export is not available in this browser.')
    context.drawImage(image, 0, 0)
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((output) => output ? resolve(output) : reject(new Error('Could not create the PNG export.')), 'image/png'))
    return blob
  } finally {
    URL.revokeObjectURL(imageUrl)
  }
}

export function ExportModal({ open, systemId, allowRemoteExports, config, name, mode, initialFormat = 'css', onEnsureSaved, onClose }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>(initialFormat)
  const [pngLayout, setPngLayout] = useState<PngLayout>('stacked')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState<string | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const canExportBinary = allowRemoteExports && Boolean(systemId)
  const availableFormats: ExportFormat[] = canExportBinary ? EXPORT_FORMATS : LOCAL_EXPORT_FORMATS
  const activeFormat = availableFormats.includes(format as never) ? format : 'css'
  const isPng = activeFormat === 'png'
  const isPdf = activeFormat === 'pdf'
  const isBinaryFormat = isPng || isPdf
  const harmonyConfig = useMemo(() => resolveHarmonyConfig(config), [config])

  useEffect(() => {
    if (!open) return
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus()
    return () => previousFocusRef.current?.focus()
  }, [open])

  const query = useQuery({
    queryKey: ['design-system-export', systemId, activeFormat, config, name, mode, pngLayout],
    queryFn: async () => {
      if (isPng) {
        const content = await createPalettePng(harmonyConfig, name, mode, pngLayout)
        return { format: 'png' as const, filename: filenameFor(name, 'png'), content }
      }

      const savedSystem = await onEnsureSaved()
      if (!savedSystem) throw new Error('Save the latest palette changes before exporting a PDF.')
      return exportDesignSystem(savedSystem.id, 'pdf')
    },
    enabled: open && (isPng || (isPdf && canExportBinary)),
    retry: false,
  })

  const localResult = useMemo(() => {
    if (isBinaryFormat) return null
    try {
      const palette = generatePalette(harmonyConfig, 0, mode)
      const content = exportPalette(palette, activeFormat as EngineExportFormat)
      const figmaDocument = activeFormat === 'figma'
        ? {
            version: 1,
            variables: Object.fromEntries((['light', 'dark'] as const)
              .filter((theme) => harmonyConfig.themeModes[theme])
              .map((theme) => [theme, Object.fromEntries(paletteTokens(generatePalette(harmonyConfig, 0, theme))
                .filter((token) => /^--(?:primary|secondary|accent|neutral)-(?:50|100|200|300|400|500|600|700|800|900|950)$/.test(token.name) || /^--semantic-(?:success|warning|error|info)$/.test(token.name))
                .map((token) => [
                token.name.replace(/^--/, '').replace(/-/g, '.'),
                { type: 'COLOR', value: token.value },
              ]))])),
            watermark: { text: WATERMARK_TEXT, logoSvg: themedLogoSvg(palette.neutral[700]) },
          }
        : null
      const output = figmaDocument ? JSON.stringify(figmaDocument, null, 2) : content
      if (!output.trim()) throw new Error('The selected format produced an empty export.')
      if (activeFormat === 'dtcg' || activeFormat === 'figma') {
        const document: unknown = JSON.parse(output)
        if (!document || typeof document !== 'object' || Array.isArray(document)) {
          throw new Error('The selected format did not produce a valid JSON object.')
        }
      }
      return { format: activeFormat, filename: filenameFor(name, activeFormat), content: output, error: null }
    } catch (error) {
      return {
        format: activeFormat,
        filename: filenameFor(name, activeFormat),
        content: '',
        error: error instanceof Error ? error.message : 'Could not prepare this export.',
      }
    }
  }, [activeFormat, harmonyConfig, isBinaryFormat, name, mode])

  if (!open) return null

  const result = isBinaryFormat ? query.data : localResult
  const localExportError = localResult?.error

  const copy = async () => {
    if (!result || typeof result.content !== 'string') return
    try {
      await navigator.clipboard.writeText(result.content)
      setCopyError(null)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
      setCopyError('Clipboard access is unavailable. Download the export instead.')
    }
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--neutral-background)]/80 p-4 backdrop-blur-sm" role="presentation" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-title"
        ref={dialogRef}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation()
            onClose()
            return
          }
          if (event.key !== 'Tab') return
          const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
          )
          if (!focusable?.length) return
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-[24px] border border-[var(--neutral-border)] bg-[var(--neutral-white)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--neutral-border)] px-5 py-4">
          <div>
            <h2 id="export-title" className="text-sm font-semibold text-[var(--heading-primary)]">Export palette</h2>
            <p className="mt-0.5 text-xs text-[var(--body-tertiary)]">Preview a format, then copy or download it.</p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close export" className="rounded-full p-2 text-[var(--body-tertiary)] hover:bg-[var(--bg-hover)] hover:text-[var(--heading-primary)]">
            <X className="size-4" />
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto border-b border-[var(--neutral-border)] px-5 py-3">
          {availableFormats.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFormat(item as ExportFormat)}
              aria-pressed={activeFormat === item}
              className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                activeFormat === item
                  ? 'border-[var(--border-accent)] bg-[var(--brand-primary-soft)] text-[var(--interactive-link)]'
                  : 'border-[var(--divider)] text-[var(--body-primary)] hover:border-[var(--neutral-border-strong)] hover:text-[var(--heading-primary)]'
              }`}
            >
              {EXPORT_LABELS[item]}
            </button>
          ))}
        </div>

        <div className="min-h-0 flex-1 p-5">
          {isPng && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[var(--body-tertiary)]">PNG layout</span>
              <div className="flex gap-2" role="group" aria-label="PNG layout">
                <button
                  type="button"
                  onClick={() => setPngLayout('stacked')}
                  aria-pressed={pngLayout === 'stacked'}
                  className={`${SUBTLE_BUTTON_CLASS} ${pngLayout === 'stacked' ? 'border-[var(--border-accent)] bg-[var(--brand-primary-soft)] text-[var(--interactive-link)]' : ''}`}
                >
                  <Rows3 className="size-3.5" aria-hidden="true" />
                  Stacked bars
                </button>
                <button
                  type="button"
                  onClick={() => setPngLayout('columns')}
                  aria-pressed={pngLayout === 'columns'}
                  className={`${SUBTLE_BUTTON_CLASS} ${pngLayout === 'columns' ? 'border-[var(--border-accent)] bg-[var(--brand-primary-soft)] text-[var(--interactive-link)]' : ''}`}
                >
                  <Columns3 className="size-3.5" aria-hidden="true" />
                  Vertical columns
                </button>
              </div>
            </div>
          )}
          {isBinaryFormat && query.isPending ? (
            <div className="flex items-center gap-2 py-12 text-sm text-[var(--body-tertiary)]"><Spinner /> Preparing export…</div>
          ) : isBinaryFormat && query.isError ? (
            <p role="alert" className="rounded-xl border border-[var(--border-accent)] bg-[var(--brand-primary-soft)] px-4 py-3 text-sm text-[var(--interactive-link)]">
              {designSystemError(query.error, 'Could not export this palette.')}
            </p>
          ) : localExportError ? (
            <p role="alert" className="rounded-xl border border-[var(--border-accent)] bg-[var(--brand-primary-soft)] px-4 py-3 text-sm text-[var(--interactive-link)]">
              {localExportError}
            </p>
          ) : isPng ? (
            <div className="flex h-80 items-center justify-center rounded-xl border border-[var(--divider)] bg-[var(--neutral-surface-secondary)] px-6 text-center text-sm text-[var(--body-tertiary)]">
              {pngLayout === 'stacked' ? 'Stacked bars' : 'Vertical columns'} PNG includes your palette and the “{WATERMARK_TEXT}” watermark with the Designers Room logo.
            </div>
          ) : result && typeof result.content === 'string' ? (
            <pre className="h-80 overflow-auto rounded-xl border border-[var(--divider)] bg-[var(--neutral-surface-secondary)] p-4 font-mono text-[11px] leading-relaxed text-[var(--body-primary)]">
              {result.content}
            </pre>
          ) : result ? (
            <p className="rounded-xl border border-[var(--divider)] bg-[var(--neutral-surface-secondary)] px-4 py-6 text-sm text-[var(--body-primary)]">
              {result.filename} is ready to download.
            </p>
          ) : null}
          {copyError && <p role="alert" className="mt-3 text-sm text-[var(--interactive-link)]">{copyError}</p>}
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--neutral-border)] px-5 py-4">
          <button type="button" onClick={onClose} className={SUBTLE_BUTTON_CLASS}>Close</button>
          <button type="button" onClick={() => void copy()} disabled={!result || typeof result.content !== 'string' || Boolean(localExportError)} className={SUBTLE_BUTTON_CLASS}>
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button type="button" onClick={download} disabled={!result || Boolean(localExportError)} className="site-cta site-cta--primary gap-2">
            <Download className="size-3.5" />
            Download
          </button>
        </div>
      </div>
    </div>
  )
}
