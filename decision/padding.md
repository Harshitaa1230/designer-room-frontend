# Padding & Spacing: Designers Room Design System

Source: [Figma, Designers Room Design System](https://www.figma.com/design/Yw39I5H1xjE71AygW96w8i/Designers-Room-%E2%80%94-Design-System?node-id=9-17&m=dev)

All values come from the spacing variables in this Figma file. Use the same scale for padding, margin and gap. Values are in px.

## Principles

- **4px base unit.** Every value up to 64 is a multiple of 4, and most are multiples of 8, so layouts stay aligned to a grid.
- **Fine steps at the small end, wide steps at the large end.** The scale moves in 4px steps up to 16, then 8px steps up to 64, then jumps to 80, 96 and 128 for page-level spacing.
- **Use tokens, not raw numbers.** Reference `spacing-N` rather than hard-coding pixel values, so the scale can change in one place.

---

## Spacing scale

| Token | Value | rem (16px base) | Typical use |
|---|---|---|---|
| `spacing-1` | 4px | 0.25rem | Icon-to-text gaps, tight inline spacing |
| `spacing-2` | 8px | 0.5rem | Small component padding, gaps between related items |
| `spacing-3` | 12px | 0.75rem | Compact button and input padding |
| `spacing-4` | 16px | 1rem | Default component padding, standard gaps |
| `spacing-5` | 24px | 1.5rem | Card padding, spacing between form fields |
| `spacing-6` | 32px | 2rem | Large card padding, group separation |
| `spacing-7` | 40px | 2.5rem | Section inner padding |
| `spacing-8` | 48px | 3rem | Section inner padding, modal padding |
| `spacing-9` | 56px | 3.5rem | Large section padding |
| `spacing-10` | 64px | 4rem | Section separation |
| `spacing-11` | 80px | 5rem | Page section separation |
| `spacing-12` | 96px | 6rem | Hero and major section spacing |
| `spacing-13` | 128px | 8rem | Largest page-level spacing |

The "Typical use" column is a suggested guide inferred from the scale. Figma stores only the values, not usage descriptions.

## Visual reference

| Token | Bar |
|---|---|
| `spacing-1` | `▏` 4 |
| `spacing-2` | `▎` 8 |
| `spacing-3` | `▍` 12 |
| `spacing-4` | `▌` 16 |
| `spacing-5` | `▋` 24 |
| `spacing-6` | `▊` 32 |
| `spacing-8` | `▉` 48 |
| `spacing-10` | `█` 64 |
| `spacing-13` | `██` 128 |

---

## CSS custom properties

```css
:root {
  --spacing-1: 4px;
  --spacing-2: 8px;
  --spacing-3: 12px;
  --spacing-4: 16px;
  --spacing-5: 24px;
  --spacing-6: 32px;
  --spacing-7: 40px;
  --spacing-8: 48px;
  --spacing-9: 56px;
  --spacing-10: 64px;
  --spacing-11: 80px;
  --spacing-12: 96px;
  --spacing-13: 128px;
}
```

## Utility classes

```css
/* Padding: all sides */
.p-1 { padding: var(--spacing-1); }
.p-2 { padding: var(--spacing-2); }
.p-3 { padding: var(--spacing-3); }
.p-4 { padding: var(--spacing-4); }
.p-5 { padding: var(--spacing-5); }
.p-6 { padding: var(--spacing-6); }
.p-8 { padding: var(--spacing-8); }

/* Padding: horizontal and vertical */
.px-4 { padding-inline: var(--spacing-4); }
.py-2 { padding-block: var(--spacing-2); }

/* Gap */
.gap-2 { gap: var(--spacing-2); }
.gap-4 { gap: var(--spacing-4); }
.gap-6 { gap: var(--spacing-6); }
```

Extend these classes to any step on the scale as needed.

## Example usage

```css
.card {
  padding: var(--spacing-5);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-4);
}

.button {
  padding: var(--spacing-2) var(--spacing-4);
}

.section {
  padding-block: var(--spacing-11);
  padding-inline: var(--spacing-6);
}
```

## Tailwind config

```js
// tailwind.config.js
module.exports = {
  theme: {
    spacing: {
      0: "0px",
      1: "4px",
      2: "8px",
      3: "12px",
      4: "16px",
      5: "24px",
      6: "32px",
      7: "40px",
      8: "48px",
      9: "56px",
      10: "64px",
      11: "80px",
      12: "96px",
      13: "128px",
    },
  },
};
```

## Notes

- **Token numbers are not pixel multiples.** `spacing-5` is 24px, not 20px. The number is the step in the scale, so always look up the value rather than multiplying by 4.
- **Component-specific padding isn't tokenized.** This node only defines the base scale. Padding for individual components (buttons, inputs, cards) is not stored as variables in Figma, so the "Typical use" column is a recommendation.
- **Scope.** This file was generated from the variables bound to node `9:17`. Variables defined elsewhere in the Figma file but not used on that node may not be listed.
