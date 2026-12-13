import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy, X } from 'lucide-react'
import { generatePalette, paletteTokens, type PaletteConfig } from '@dr/color-engine'
import type { PreviewMode } from '@/features/design-system/state/usePaletteStore'
import { resolveHarmonyConfig } from '@/features/design-system/state/harmony'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'

type PromptStyle = 'apply' | 'generate' | 'audit'

const PROMPT_STYLES: { id: PromptStyle; label: string }[] = [
  { id: 'apply', label: 'Apply to an existing UI' },
  { id: 'generate', label: 'Generate a new interface' },
  { id: 'audit', label: 'Audit colors and contrast' },
]

function makePrompt(style: PromptStyle, config: PaletteConfig, mode: PreviewMode): string {
  const harmonyConfig = resolveHarmonyConfig(config)
  const themes: PreviewMode[] = harmonyConfig.themeModes.light && harmonyConfig.themeModes.dark
    ? ['light', 'dark']
    : harmonyConfig.themeModes.light ? ['light'] : ['dark']
  const tokens = themes.map((theme) => {
    const palette = generatePalette(harmonyConfig, 0, theme)
    const values = paletteTokens(palette).map(({ name, value }) => `${name}: ${value.toUpperCase()}`).join('\n')
    return `${theme.toUpperCase()} THEME TOKENS\n${values}`
  }).join('\n\n')
  const task = style === 'apply'
    ? 'Apply these tokens to the existing interface. Map current colors to the closest matching tokens and preserve the current layout, behavior, and content.'
    : style === 'generate'
      ? 'Generate a polished, production-ready interface using these tokens. Keep the visual hierarchy clear and use consistent spacing and typography.'
      : 'Audit the interface color usage against these tokens. Identify unmapped colors, weak foreground/background pairs, and missing interaction-state colors; recommend specific token-based fixes.'

  return `Act as a careful UI implementation assistant. ${task}

Theme: current preview is ${mode}; palette support: ${themes.join(' and ')}. Use the matching token section for each theme.

Usage rules:
- Use the provided token values; do not invent replacement colors or leave placeholder values.
- Use primary, secondary, and accent for product hierarchy. Reserve semantic success, warning, error, and info colors for their matching statuses.
- Use neutral tokens for text, surfaces, borders, and dividers. Maintain readable foreground/background contrast and visible focus indicators.
- Define hover, focus, active, disabled, loading, and error states for interactive components. Do not communicate status by color alone; include text, icons, or other cues.
- Keep light and dark theme values consistent with the requested theme support.

Current palette tokens:
${tokens}`
}

export function AIPromptModal({
  open,
  config,
  mode,
  onClose,
}: {
  open: boolean
  config: PaletteConfig
  mode: PreviewMode
  onClose: () => void
}) {
  const [style, setStyle] = useState<PromptStyle>('apply')
  const [draft, setDraft] = useState('')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState<string | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const generatedPrompt = useMemo(() => makePrompt(style, config, mode), [style, config, mode])

  useEffect(() => {
    if (!open) return
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus()
    setDraft(generatedPrompt)
    setCopyError(null)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previousFocusRef.current?.focus()
    }
  }, [open, generatedPrompt, onClose])

  if (!open) return null

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(draft)
      setCopied(true)
      setCopyError(null)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
      setCopyError('Clipboard access is unavailable. Select and copy the prompt text instead.')
    }
  }

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" role="presentation" onClick={onClose}>
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-prompt-title"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key !== 'Tab') return
          const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])')
          if (!focusable?.length) return
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
          else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
        }}
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[var(--neutral-black)] text-[var(--heading-primary)] shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 id="ai-prompt-title" className="text-sm font-semibold">Copy AI prompt</h2>
            <p className="mt-1 text-xs text-white/60">The prompt includes current palette tokens. Edit it before copying if needed.</p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close AI prompt" className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"><X className="size-4" aria-hidden="true" /></button>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
          <label htmlFor="ai-prompt-style" className="text-xs font-medium">Prompt style</label>
          <select id="ai-prompt-style" value={style} onChange={(event) => { setStyle(event.target.value as PromptStyle); setCopied(false) }} className="min-w-56 rounded-lg border border-white/15 bg-[var(--neutral-deep-black)] px-3 py-2 text-xs text-white">
            {PROMPT_STYLES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </div>

        <div className="min-h-0 flex-1 p-5">
          <label htmlFor="ai-prompt-content" className="sr-only">Editable AI prompt with current palette tokens</label>
          <textarea
            id="ai-prompt-content"
            value={draft}
            onChange={(event) => { setDraft(event.target.value); setCopied(false); setCopyError(null) }}
            spellCheck={false}
            className="h-[min(52vh,34rem)] w-full resize-y rounded-xl border border-white/10 bg-[var(--neutral-deep-black)] p-4 font-mono text-xs leading-relaxed text-white/85 outline-none focus:border-[var(--brand-primary)]/60 focus:ring-2 focus:ring-[var(--brand-primary)]/20"
          />
          <p className="mt-2 text-[11px] text-white/45">Generated from the current palette at the time this dialog opens.</p>
          {copyError && <p role="alert" className="mt-2 text-xs text-rose-300">{copyError}</p>}
        </div>

        <footer className="flex justify-end gap-2 border-t border-white/10 px-5 py-3">
          <button type="button" onClick={onClose} className={SUBTLE_BUTTON_CLASS}>Close</button>
          <button type="button" onClick={() => void copyPrompt()} className={SUBTLE_BUTTON_CLASS}>
            {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy prompt'}
          </button>
        </footer>
      </section>
    </div>
  )
}
