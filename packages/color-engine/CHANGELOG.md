# Changelog

## 2.0.0

### Added

- `engineVersion` support with automatic v1/v2 dispatch. Legacy configs without the field remain v1.
- Frozen v1 implementation, 50 v1 golden snapshots, and a v1 documentation reference.
- Gamut-aware v2 chroma using OKLCH lightness/hue preservation and sRGB/P3 helpers.
- Achromatic hue fallback and exact primary-anchor placement.
- `wcagRatio()`, `apca()`, and `solveLightness()` contrast helpers.
- WCAG scale targets for `500`, `600`, and the `50`/`950` text pair, with automatic chroma reduction for vivid hues.
- Strict lightness monotonicity and automatic text colors for every scale step.
- Harmony role-separation checks, semantic hue nudging, and protan/deutan verification.
- Neutral chroma floor of `0.012–0.02`.
- Dark-mode lightness map, `L ≈ 0.18` background, reduced chroma, and elevated surfaces.
- CSS, Tailwind v4, DTCG, and Figma exporters with HEX/P3/OKLCH fallbacks.
- 360-hue v2 golden strip and fast-check property suite.
- Builder upgrade flow with a before/after token diff.
- WCAG/APCA contrast helpers are available to consumers through the public engine API.

### Changed

- Monolithic `src/index.ts` split into focused modules; `index.ts` is now public API only.
- New palettes default to `engineVersion: 2`.
- Engine version is persisted through backend-supported `extensions.colorEngineVersion` without changing the strict config schema.

### Compatibility

- Existing saved projects keep rendering with v1 until the user explicitly upgrades.
- Backend payloads remain config-only; computed colors are never sent to the backend.
