# Typography: Designers Room Design System

Source: [Figma, Designers Room Design System](https://www.figma.com/design/Yw39I5H1xjE71AygW96w8i/Designers-Room-%E2%80%94-Design-System?node-id=5-38&m=dev)

All values come from the text styles in this Figma file. Token names follow the `Group/Style` pattern used in Figma. Sizes, line heights and letter spacing are in px.

## Principles

- **Two typefaces, two jobs.** Space Grotesk carries display and heading text. Inter carries everything else: paragraphs, labels, buttons, navigation, forms and utility text.
- **Headings are tight.** Letter spacing tightens as size grows, from `0` at 18px down to `-2` at 64px, which keeps large type compact and confident.
- **Weight signals role.** Display and H1 to H3 are Bold (700). H4 to H6 drop to Medium (500). Interactive elements (buttons, badges, table headers) are Semi Bold (600). Reading text is Regular (400).
- **Line height follows a 4px grid.** Every style uses a line height divisible by 2, and most by 4, for easy alignment with the spacing scale.

## Font families

| Role | Family | Weights used |
|---|---|---|
| Display and headings | Space Grotesk | Bold 700, Medium 500 |
| Body, UI and utility | Inter | Regular 400, Medium 500, Semi Bold 600, Bold 700 |

---

## 1. Display

Space Grotesk, Bold (700). For hero sections and large marketing moments.

| Token | Size | Line height | Letter spacing |
|---|---|---|---|
| `Display/Display 1` | 64 | 72 | -2 |
| `Display/Display 2` | 56 | 64 | -1.5 |
| `Display/Display 3` | 48 | 56 | -1 |

## 2. Heading

Space Grotesk. H1 to H3 are Bold (700). H4 to H6 are Medium (500).

| Token | Weight | Size | Line height | Letter spacing |
|---|---|---|---|---|
| `Heading/H1` | Bold 700 | 40 | 48 | -1 |
| `Heading/H2` | Bold 700 | 32 | 40 | -0.75 |
| `Heading/H3` | Bold 700 | 28 | 36 | -0.5 |
| `Heading/H4` | Medium 500 | 24 | 32 | -0.5 |
| `Heading/H5` | Medium 500 | 20 | 28 | -0.25 |
| `Heading/H6` | Medium 500 | 18 | 26 | 0 |

## 3. Paragraph

Inter, Regular (400). For running body copy.

| Token | Size | Line height | Letter spacing |
|---|---|---|---|
| `Paragraph/Paragraph Large` | 18 | 28 | 0 |
| `Paragraph/Paragraph Medium` | 16 | 24 | 0 |
| `Paragraph/Paragraph Small` | 14 | 22 | 0 |
| `Paragraph/Paragraph XSmall` | 12 | 18 | 0.1 |

## 4. Label

Inter. For field labels, tags and small categorizing text.

| Token | Weight | Size | Line height | Letter spacing |
|---|---|---|---|---|
| `Label/Label Large` | Semi Bold 600 | 16 | 24 | 0 |
| `Label/Label Medium` | Medium 500 | 14 | 20 | 0 |
| `Label/Label Small` | Medium 500 | 12 | 18 | 0.2 |
| `Label/Overline` | Bold 700 | 11 | 16 | 1 |

`Label/Overline` is the only style intended for uppercase text. Apply uppercase in code rather than typing the content in capitals.

## 5. Button

Inter, Semi Bold (600).

| Token | Size | Line height | Letter spacing |
|---|---|---|---|
| `Button/Button Large` | 16 | 24 | 0 |
| `Button/Button Medium` | 14 | 20 | 0 |
| `Button/Button Small` | 12 | 18 | 0 |

## 6. Navigation

Inter, Medium (500).

| Token | Size | Line height | Letter spacing |
|---|---|---|---|
| `Navigation/Navigation Large` | 16 | 24 | 0 |
| `Navigation/Navigation Medium` | 14 | 20 | 0 |
| `Navigation/Navigation Small` | 12 | 18 | 0 |

## 7. Form

Inter. Text styles for inputs and their supporting messages.

| Token | Weight | Size | Line height | Letter spacing |
|---|---|---|---|---|
| `Form/Input Text` | Regular 400 | 14 | 20 | 0 |
| `Form/Input Placeholder` | Regular 400 | 14 | 20 | 0 |
| `Form/Input Label` | Medium 500 | 14 | 20 | 0 |
| `Form/Input Helper` | Regular 400 | 12 | 18 | 0 |
| `Form/Input Error` | Medium 500 | 12 | 18 | 0 |
| `Form/Input Success` | Medium 500 | 12 | 18 | 0 |

## 8. Utility

Inter. Small, supporting text for specific components.

| Token | Weight | Size | Line height | Letter spacing |
|---|---|---|---|---|
| `Utility/Caption` | Regular 400 | 12 | 18 | 0 |
| `Utility/Helper Text` | Regular 400 | 12 | 18 | 0 |
| `Utility/Tooltip` | Medium 500 | 12 | 16 | 0 |
| `Utility/Badge` | Semi Bold 600 | 11 | 16 | 0.2 |
| `Utility/Breadcrumb` | Medium 500 | 13 | 20 | 0 |
| `Utility/Table Header` | Semi Bold 600 | 13 | 20 | 0 |
| `Utility/Table Body` | Regular 400 | 14 | 22 | 0 |

---

## Text color pairing

Typography tokens define type only. Pair them with these color tokens from `color.md`:

| Text role | Color token | Hex |
|---|---|---|
| Display and headings | `Heading Text/Heading Primary` | `#28231E` |
| Body paragraphs | `Body Text/Body Primary` | `#494239` |
| Supporting text | `Body Text/Body Secondary` | `#6D6459` |
| Captions, metadata | `Body Text/Body Tertiary` | `#867D70` |
| Placeholder | `Body Text/Placeholder` | `#9A9184` |
| Links, active items | `Interactive Text/Link` | `#FF5A00` |
| Text on dark | `Interactive Text/Inverse` | `#EFECE3` |
| Error text | `Semantic/Warning` | `#A92700` |
| Success text | `Semantic/Success` | `#52A900` |

## CSS custom properties

```css
:root {
  --font-heading: "Space Grotesk", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
}
```

## CSS classes

```css
/* Display */
.display-1 { font: 700 64px/72px var(--font-heading); letter-spacing: -2px; }
.display-2 { font: 700 56px/64px var(--font-heading); letter-spacing: -1.5px; }
.display-3 { font: 700 48px/56px var(--font-heading); letter-spacing: -1px; }

/* Heading */
.h1 { font: 700 40px/48px var(--font-heading); letter-spacing: -1px; }
.h2 { font: 700 32px/40px var(--font-heading); letter-spacing: -0.75px; }
.h3 { font: 700 28px/36px var(--font-heading); letter-spacing: -0.5px; }
.h4 { font: 500 24px/32px var(--font-heading); letter-spacing: -0.5px; }
.h5 { font: 500 20px/28px var(--font-heading); letter-spacing: -0.25px; }
.h6 { font: 500 18px/26px var(--font-heading); letter-spacing: 0; }

/* Paragraph */
.paragraph-lg { font: 400 18px/28px var(--font-body); }
.paragraph-md { font: 400 16px/24px var(--font-body); }
.paragraph-sm { font: 400 14px/22px var(--font-body); }
.paragraph-xs { font: 400 12px/18px var(--font-body); letter-spacing: 0.1px; }

/* Label */
.label-lg { font: 600 16px/24px var(--font-body); }
.label-md { font: 500 14px/20px var(--font-body); }
.label-sm { font: 500 12px/18px var(--font-body); letter-spacing: 0.2px; }
.overline { font: 700 11px/16px var(--font-body); letter-spacing: 1px; text-transform: uppercase; }

/* Button */
.button-lg { font: 600 16px/24px var(--font-body); }
.button-md { font: 600 14px/20px var(--font-body); }
.button-sm { font: 600 12px/18px var(--font-body); }

/* Navigation */
.nav-lg { font: 500 16px/24px var(--font-body); }
.nav-md { font: 500 14px/20px var(--font-body); }
.nav-sm { font: 500 12px/18px var(--font-body); }

/* Form */
.input-text        { font: 400 14px/20px var(--font-body); }
.input-placeholder { font: 400 14px/20px var(--font-body); }
.input-label       { font: 500 14px/20px var(--font-body); }
.input-helper      { font: 400 12px/18px var(--font-body); }
.input-error       { font: 500 12px/18px var(--font-body); }
.input-success     { font: 500 12px/18px var(--font-body); }

/* Utility */
.caption      { font: 400 12px/18px var(--font-body); }
.helper-text  { font: 400 12px/18px var(--font-body); }
.tooltip      { font: 500 12px/16px var(--font-body); }
.badge        { font: 600 11px/16px var(--font-body); letter-spacing: 0.2px; }
.breadcrumb   { font: 500 13px/20px var(--font-body); }
.table-header { font: 600 13px/20px var(--font-body); }
.table-body   { font: 400 14px/22px var(--font-body); }
```

## Notes

- **Duplicate styles.** `Utility/Caption`, `Utility/Helper Text` and `Form/Input Helper` share identical values (Inter Regular 12/18). Likewise `Form/Input Text` and `Form/Input Placeholder` match. Reference the semantic token in components so each can change independently. Placeholder is distinguished by color (`#9A9184`), not type.
- **Letter spacing units.** Figma reported letter spacing as plain numbers (for example `-2` on a 64px style). They are treated as px here. If your Figma file uses percentage spacing, convert accordingly.
- **Font loading.** Both families are available on Google Fonts. Load only the weights listed above: Space Grotesk 500 and 700, and Inter 400, 500, 600 and 700.
- **Scope.** This file was generated from the styles bound to node `5:38`. Styles defined elsewhere in the Figma file but not used on that node may not be listed.
