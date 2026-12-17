import { useMemo, useState } from 'react'
import {
  generateIntelligentPalette,
  type GenerationContext,
  type GenerationRequest,
  type Industry,
  type IntelligentGenerationResult,
  type RankedPaletteCandidate,
  type UseCase,
  type VisualTone,
  type SaturationPreference,
  type EnergyPreference,
  type PaletteConfig,
} from '@dr/color-engine'
import { Sparkles } from 'lucide-react'
import { SUBTLE_BUTTON_CLASS } from '@/features/design-system/components/ui'

const INDUSTRIES: Industry[] = [
  'technology', 'finance', 'healthcare', 'education', 'ecommerce', 'gaming',
  'food-beverage', 'media-entertainment', 'travel-hospitality',
]
const USE_CASES: UseCase[] = [
  'saas-dashboard', 'marketing-website', 'ecommerce-storefront', 'mobile-application',
  'enterprise-application', 'data-visualization', 'landing-page', 'content-platform',
]
const TONES: VisualTone[] = ['calm', 'professional', 'approachable', 'modern', 'expressive']
const SATURATION: SaturationPreference[] = ['restrained', 'balanced', 'vivid']
const CONTRAST: Array<'standard' | 'high'> = ['standard', 'high']
const ENERGY: EnergyPreference[] = ['low', 'moderate', 'high']

interface IntelligentGenerationPanelProps {
  config: PaletteConfig
  mode: 'light' | 'dark'
  onApply: (config: PaletteConfig) => void
}

function label(value: string): string {
  return value.replaceAll('-', ' ').replace(/\b\w/g, (character) => character.toUpperCase())
}

function candidateColors(candidate: RankedPaletteCandidate): string[] {
  const { palette } = candidate
  return [palette.primary[500], palette.secondary[500], palette.accent[500], palette.neutral[500], palette.semantic.success, palette.semantic.warning, palette.semantic.error, palette.semantic.info]
}

function OptionCard({
  candidate,
  recommended,
  onApply,
}: {
  candidate: RankedPaletteCandidate
  recommended: boolean
  onApply: () => void
}) {
  const { evaluation } = candidate
  return (
    <article className="rounded-xl border border-white/10 bg-white/[0.025] p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="text-xs font-semibold">Option {evaluation.rank ?? '—'}</h4>
          <p className="mt-0.5 text-[10px] text-white/55">{recommended ? 'Engine recommendation' : candidate.id}</p>
        </div>
        <span className={`rounded-full px-2 py-1 text-[10px] ${evaluation.passedConstraints ? 'bg-emerald-400/10 text-emerald-300' : 'bg-rose-400/10 text-rose-300'}`}>
          {evaluation.passedConstraints ? 'Meets constraints' : 'Constraint failed'}
        </span>
      </div>
      <div className="mt-3 flex h-8 overflow-hidden rounded-md border border-white/10" aria-label="Generated palette colors">
        {candidateColors(candidate).map((color, index) => <span key={`${color}-${index}`} className="min-w-0 flex-1" style={{ backgroundColor: color }} title={color.toUpperCase()} />)}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-white/60">
        <span>Overall <b className="text-white">{Math.round(evaluation.scores.overall * 100)}%</b></span>
        <span>Contrast <b className="text-white">{Math.round(evaluation.scores.contrast * 100)}%</b></span>
        <span>Harmony <b className="text-white">{Math.round(evaluation.scores.harmony * 100)}%</b></span>
        <span>Distinctness <b className="text-white">{Math.round(evaluation.scores.distinguishability * 100)}%</b></span>
      </div>
      {evaluation.constraintFailures.length > 0 && (
        <p className="mt-2 text-[10px] leading-relaxed text-rose-300">{evaluation.constraintFailures.join(' · ')}</p>
      )}
      <button type="button" disabled={!evaluation.passedConstraints} onClick={onApply} className={`${SUBTLE_BUTTON_CLASS} mt-3 w-full justify-center disabled:cursor-not-allowed disabled:opacity-45`}>
        Use this option
      </button>
    </article>
  )
}

export function IntelligentGenerationPanel({ config, mode, onApply }: IntelligentGenerationPanelProps) {
  const [industry, setIndustry] = useState<Industry>('technology')
  const [useCase, setUseCase] = useState<UseCase>('saas-dashboard')
  const [visualTone, setVisualTone] = useState<VisualTone>('modern')
  const [saturation, setSaturation] = useState<SaturationPreference>('balanced')
  const [contrast, setContrast] = useState<'standard' | 'high'>('standard')
  const [energy, setEnergy] = useState<EnergyPreference>('moderate')
  const [candidateCount, setCandidateCount] = useState(5)
  const [minimumTextContrast, setMinimumTextContrast] = useState<number | null>(null)
  const [minimumSemanticSeparation, setMinimumSemanticSeparation] = useState<number | null>(null)
  const [result, setResult] = useState<IntelligentGenerationResult | null>(null)
  const [generatedFrom, setGeneratedFrom] = useState<PaletteConfig | null>(null)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const context = useMemo<GenerationContext>(() => ({
    industry,
    useCase,
    preferences: { visualTone, saturation, contrast, energy },
  }), [industry, useCase, visualTone, saturation, contrast, energy])
  const request = useMemo<GenerationRequest>(() => ({
    candidateCount,
    mode,
    context,
    constraints: {
      ...(minimumTextContrast !== null ? { minimumTextContrast } : {}),
      ...(minimumSemanticSeparation !== null ? { minimumSemanticSeparation } : {}),
    },
  }), [candidateCount, mode, context, minimumTextContrast, minimumSemanticSeparation])
  const currentResult = generatedFrom === config ? result : null
  const candidates = currentResult
    ? [...currentResult.candidates].sort((left, right) => (left.evaluation.rank ?? 99) - (right.evaluation.rank ?? 99))
    : []

  const generateOptions = () => {
    setGenerating(true)
    setError(null)
    setResult(null)
    const v2Config: PaletteConfig = {
      ...config,
      engineVersion: 2,
      extensions: { ...(config.extensions ?? {}), colorEngineVersion: 2 },
    }
    try {
      const generated = generateIntelligentPalette(v2Config, request)
      setGeneratedFrom(config)
      setResult(generated)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not generate palette options. Please adjust the settings and try again.')
    } finally {
      setGenerating(false)
    }
  }

  const applyCandidate = (candidate: RankedPaletteCandidate) => {
    if (!currentResult || !candidate.evaluation.passedConstraints) return
    const v2Config: PaletteConfig = {
      ...config,
      engineVersion: 2,
      extensions: { ...(config.extensions ?? {}), colorEngineVersion: 2 },
    }
    try {
      const selected = generateIntelligentPalette(v2Config, {
        ...request,
        seed: currentResult.metadata.baseSeed,
        selectedCandidateId: candidate.id,
      })
      if (selected.status === 'selected') onApply(selected.finalConfig)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'This option could not be applied. Generate a fresh set and try again.')
    }
  }

  const select = <T extends string>(
    id: string,
    value: T,
    values: readonly T[],
    update: (next: T) => void,
  ) => (
    <label className="block min-w-0 text-[10px] font-medium text-white/65">
      {label(id)}
      <select id={id} value={value} onChange={(event) => update(event.target.value as T)} className="mt-1 w-full rounded-lg border border-white/15 bg-[var(--neutral-deep-black)] px-2 py-2 text-[11px] text-white">
        {values.map((item) => <option key={item} value={item}>{label(item)}</option>)}
      </select>
    </label>
  )

  return (
    <section className="space-y-3" aria-labelledby="intelligent-generation-title">
      <div>
        <h3 id="intelligent-generation-title" className="text-xs font-semibold">Intelligent palette options</h3>
        <p className="mt-1 text-[10px] leading-relaxed text-white/55">Generate ranked choices. Hard accessibility constraints filter out options that fail.</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {select('generation-industry', industry, INDUSTRIES, setIndustry)}
        {select('generation-use-case', useCase, USE_CASES, setUseCase)}
        {select('generation-tone', visualTone, TONES, setVisualTone)}
        {select('generation-saturation', saturation, SATURATION, setSaturation)}
        {select('generation-contrast-preference', contrast, CONTRAST, setContrast)}
        {select('generation-energy', energy, ENERGY, setEnergy)}
      </div>

      <details className="rounded-lg border border-white/10 bg-black/10 p-2">
        <summary className="cursor-pointer text-[10px] font-medium text-white/70">Advanced constraints</summary>
        <div className="mt-3 space-y-3">
          <label className="flex items-center gap-2 text-[10px] text-white/70">
            <input type="checkbox" checked={minimumTextContrast !== null} onChange={(event) => setMinimumTextContrast(event.target.checked ? 4.5 : null)} />
            Minimum text contrast
          </label>
          {minimumTextContrast !== null && <label className="block text-[10px] text-white/55">WCAG ratio
            <input type="number" min="1" max="21" step="0.5" value={minimumTextContrast} onChange={(event) => setMinimumTextContrast(Number(event.target.value))} className="mt-1 w-full rounded-md border border-white/15 bg-neutral-900 px-2 py-1.5 text-white" />
          </label>}
          <label className="flex items-center gap-2 text-[10px] text-white/70">
            <input type="checkbox" checked={minimumSemanticSeparation !== null} onChange={(event) => setMinimumSemanticSeparation(event.target.checked ? 0.09 : null)} />
            Minimum semantic color separation
          </label>
          {minimumSemanticSeparation !== null && <label className="block text-[10px] text-white/55">OKLab ΔE (0–1)
            <input type="number" min="0" max="1" step="0.01" value={minimumSemanticSeparation} onChange={(event) => setMinimumSemanticSeparation(Number(event.target.value))} className="mt-1 w-full rounded-md border border-white/15 bg-neutral-900 px-2 py-1.5 text-white" />
          </label>}
          <label className="block text-[10px] text-white/55">Options to compare: {candidateCount}
            <input type="range" min="2" max="12" value={candidateCount} onChange={(event) => setCandidateCount(Number(event.target.value))} className="mt-1 w-full accent-orange-500" />
          </label>
        </div>
      </details>

      {config.engineVersion !== 2 && <p className="text-[10px] text-amber-200/80">Applying a ranked option upgrades this palette to the V2 color engine.</p>}
      <button type="button" onClick={generateOptions} disabled={generating} className={`${SUBTLE_BUTTON_CLASS} w-full justify-center disabled:opacity-60`}>
        <Sparkles className="size-3.5" aria-hidden="true" />
        {generating ? 'Generating options…' : 'Generate options'}
      </button>

      {error && <p className="rounded-lg border border-rose-300/20 bg-rose-400/10 p-2 text-[10px] text-rose-200" role="alert">{error}</p>}
      {currentResult?.status === 'no-valid-candidate' && <p className="rounded-lg border border-amber-300/20 bg-amber-300/10 p-2 text-[10px] text-amber-100" role="status">{currentResult.diagnostic.message} {currentResult.diagnostic.suggestedAction}</p>}
      {currentResult?.status === 'selected' && (
        <div className="space-y-2" aria-label="Ranked palette options">
          <p className="text-[10px] text-white/55">{currentResult.explanation.summary}</p>
          {candidates.map((candidate) => <OptionCard key={candidate.id} candidate={candidate} recommended={candidate.id === currentResult.selectedCandidate.id} onApply={() => applyCandidate(candidate)} />)}
        </div>
      )}
    </section>
  )
}
