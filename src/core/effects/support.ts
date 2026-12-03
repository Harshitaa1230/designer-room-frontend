export interface SupportFeature { id: string; label: string; css: string; fallback: string }
export const SUPPORT_FEATURES: SupportFeature[] = [
  { id: 'backdrop-filter', label: 'Backdrop filter', css: 'backdrop-filter: blur(1px)', fallback: 'Use a more opaque surface color.' },
  { id: 'corner-shape', label: 'Corner shape', css: 'corner-shape: squircle', fallback: 'Use a rounded border radius.' },
  { id: 'color-mix', label: 'Color mix', css: 'color: color-mix(in oklch, red, blue)', fallback: 'Use a precomputed solid color.' },
  { id: 'relative-color', label: 'Relative colors', css: 'color: oklch(from red l c h)', fallback: 'Use an explicit sRGB color.' },
]
export function supportFallback(feature: string, fallback: string): string { return `@supports not (${feature}) {\n  ${fallback}\n}` }
