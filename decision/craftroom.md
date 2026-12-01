# Prompt: Build the Color System Builder UI (Designers Room)

You are building the frontend of the **Color System Builder**, a feature of Designers Room. The backend is a NestJS API. Build ONLY what the backend supports. Do not add features, buttons, tabs, or states that have no backend or engine support listed below.

---

## 1. Goal

A premium, video-editor-style interface where a user:
1. Picks a base color and harmony mode
2. Gets an auto-generated palette (roles + 50-950 shade scales)
3. Manually overrides any color, locks colors, regenerates the rest
4. Sees it live on a sample UI
5. Saves, shares, forks and exports it

---

## 2. Stack and rules

- React + Vite, JavaScript/TypeScript matching the existing repo
- Tailwind v4, **CSS variables in `src/index.css`**, dark default with `.light` override
- Reuse existing theme tokens only. Never hardcode brand hex in components.
  - Accent: `--accent` (#ff6a00), accent-text, accent-strong, on-accent
  - Backgrounds: page, card, inset
  - Text: primary, soft, body, muted
  - Borders: border-card, border-accent
  - Status: success-text, danger-text
- Follow the existing CTA style of the app (orange primary, same radius, same hover and focus states). Do not invent a new button style.
- The user's *palette* colors (the swatches and the preview card) are data, not theme. Render them with inline styles from state.
- Use `react-resizable-panels` for the editor layout.
- Use `culori` through the shared `@dr/color-engine` package. The UI never does its own color math.

---

## 3. Layout (video-editor structure, premium look)

Floating rounded panels with hairline borders and soft depth, on the page background with a faint accent glow. Panels:

| Area | Content |
|---|---|
| **Top bar** | Palette name (editable), save status, Undo, Redo, Light/Dark preview toggle, Share, Export |
| **Left panel** | Base color (swatch + hex input), Harmony chips, "Regenerate unlocked" button, Presets list |
| **Center panel** | Live preview card (navbar, hero, buttons, cards, success/error) using the current palette |
| **Right panel (Inspector)** | Selected color (role / shade, hex), Edit base, Reset to auto, OKLCH sliders (L, C, H), Contrast checks, "Use [shade] for text buttons" fix button |
| **Bottom (Timeline)** | Ruler 50 to 950. Tracks: Primary, Secondary, Accent, Neutral, Semantic. Each track = clips (one per shade). Track header: role name, base hex, lock icon, "edited" dot. Playhead sits on the selected shade. |

Semantic track = 4 wide clips (Success, Warning, Error, Info).

Panels must be resizable and collapsible. Keyboard: `Cmd/Ctrl+Z` undo, `Cmd/Ctrl+Shift+Z` redo.

---

## 4. Palette state = backend config (single source of truth)

The UI state IS the config the backend stores. No extra fields.

```json
{
  "schemaVersion": 1,
  "baseColors": { "primary": "#ff6a00", "secondary": null, "accent": null },
  "harmonyMode": "analogous",
  "overrides": { "secondary.base": "#0ea5e9", "primary.600": "#c2410c" },
  "locks": ["primary"],
  "themeModes": { "light": true, "dark": true },
  "neutralTint": "warm"
}
```

Rules:
- `harmonyMode`: `analogous | complementary | triadic | split-complementary | monochrome`
- `overrides` keys: `<role>.base` (regenerates that role's scale) or `<role>.<shade>` (one shade). Roles: `primary, secondary, accent, neutral, semantic.success, semantic.warning, semantic.error, semantic.info`
- `locks`: role names that survive "Regenerate unlocked"
- `neutralTint` is sent with its default and has **no UI** in this phase
- Computed palettes are derived on the client via `generatePalette(config)`. **Never send computed colors to the backend.**
- "Edited" dot = key exists in `overrides`. "Reset to auto" = delete that key.
- Undo/redo = local history stack of config snapshots. No server involvement.

---

## 5. Backend contract (build against these exactly)

Base URL from env. Auth via the app's existing auth (same token handling as the rest of the frontend).

| Action in UI | Endpoint |
|---|---|
| Save new palette | `POST /design-systems` body `{ name, config, visibility? }` |
| Autosave | `PATCH /design-systems/:id` body `{ config }` (debounced 2s; config only) |
| Rename | `PATCH /design-systems/:id` body `{ name }` |
| Open one | `GET /design-systems/:id` |
| My palettes (dashboard) | `GET /design-systems` |
| Delete | `DELETE /design-systems/:id` |
| Fork | `POST /design-systems/:id/fork` |
| Public view | `GET /s/:slug` |
| Presets (left panel) | `GET /presets` returns `[{ id, name, config, tags }]` |
| Export | `GET /design-systems/:id/export?format=css\|tailwind\|json\|figma` |

Assumed shapes (confirm with backend and adjust in ONE api module):
- System: `{ id, name, config, visibility, slug, forkedFromId, createdAt, updatedAt }`
- Export response: `{ format, filename, content }` (string content)
- Visibility values: `private | public | unlisted`

All API calls live in one `src/api/designSystems.js` module. Components never call `fetch` directly. Handle: 401 (open login), 403, 404, 422 (validation error, show message), 429 (rate limit, show "try again shortly").

---

## 6. Behavior by auth state

**Guest (no login)**
- Builder fully works in-browser, zero API calls except `GET /presets`
- Palette persists in `localStorage` so a refresh does not lose work
- Save, Share, Export, Fork, dashboard: clicking opens the login prompt. After login, continue the action.

**Logged in**
- First Save creates the system (`POST`), then autosave uses `PATCH`
- Save status in top bar: `Unsaved | Saving | Saved | Error`

---

## 7. Export modal

- Opens from the Export button
- If unsaved: save first, then export
- Tabs: **CSS variables, Tailwind, Tokens JSON, Figma**. Exactly these four.
- Each tab: code preview of `content`, Copy button, Download button (uses `filename`)
- Loading, error and 429 states

---

## 8. Share

- Share popover: visibility selector (`private | public | unlisted`) saved via `PATCH`, and a Copy link button for `/s/:slug` (enabled only when not private)
- Public page `/s/:slug`: same editor layout, read-only (inputs disabled, no autosave), top bar shows a **Fork and edit** button. Guests are sent to login first.

---

## 9. Dashboard: "My design systems"

Route `/design-systems`. Grid of cards from `GET /design-systems`: name, mini swatch strip (derived from config), updated date. Actions: Open, Delete (with confirm). Empty state with "New palette".

---

## 10. Contrast panel

Client-side only via the engine: `contrastRatio`, `suggestFix`. Show text-on-surface pairs for the selected color with Pass/Fail AA. Warnings never block edits. The fix button applies a shade through an override key.

---

## 11. Do NOT build (no backend or engine support)

- PNG or PDF palette sheet export
- Figma plugin or direct Figma push
- Version history UI (undo/redo is local only)
- Typography, spacing, radius, shadow, component customization
- Likes, comments, public gallery, trending
- Import from CSS/Tailwind/Figma
- Team or workspace features
- AI palette suggestions
- Mobile/desktop preview toggle, contrast overlay on the preview
- Drag-to-shape the lightness curve, or any control that writes a config key not listed in section 4
- Any new endpoint call not listed in section 5

If something seems missing, leave a `TODO(backend)` comment instead of building it.

---

## 12. File structure

```
src/features/design-system/
  api/designSystems.js
  state/usePaletteStore.js      (config, selection, history, lock/override actions)
  state/useAutosave.js
  components/TopBar.jsx
  components/LeftPanel.jsx
  components/PreviewCard.jsx
  components/Inspector.jsx
  components/Timeline/ (Ruler, Track, Clip, Playhead)
  components/ExportModal.jsx
  components/SharePopover.jsx
  pages/Builder.jsx
  pages/PublicView.jsx
  pages/Dashboard.jsx
```

---

## 13. Acceptance checklist

- [ ] Config in the store matches section 4 exactly; no computed colors are ever sent
- [ ] Guest can build with no API calls except presets; refresh keeps work
- [ ] Lock + Regenerate only changes unlocked roles
- [ ] "Edited" dot and Reset to auto work per color and per shade
- [ ] Undo/redo works across overrides, locks, harmony and base changes
- [ ] Autosave sends `PATCH { config }` only, debounced 2s, no request storm while dragging sliders
- [ ] Export modal shows exactly four formats from the server
- [ ] Public page is read-only with Fork and edit
- [ ] Only endpoints from section 5 are called
- [ ] No hardcoded brand hex; theme tokens only
- [ ] Panels resize and collapse; keyboard undo/redo works
- [ ] All API errors surface a readable message
