# Color: Designers Room Design System

Source: [Figma, Designers Room Design System](https://www.figma.com/design/Yw39I5H1xjE71AygW96w8i/Designers-Room-%E2%80%94-Design-System?node-id=2-2&m=dev)

All values are pulled from the Figma variables in this file. Token names follow the `Group/Token` pattern used in Figma.

## Principles

- **Orange is the brand.** `#FF5A00` is the single action and accent color. Use it for primary buttons, links, active states, focus rings and icon accents.
- **Warm neutrals, not pure grays.** Text, borders and surfaces share a warm brown-gray undertone. Avoid mixing in cool grays.
- **Darker orange for interaction.** Hover and active states shift to `#E64F00` and `#C94300`. Text hover uses `#C94300`.
- **Pure white is reserved** for button text on dark or orange fills, inverse icons, and input backgrounds.

---

## 1. Brand

| Token | Hex | Usage |
|---|---|---|
| `Brand/Primary` | `#FF5A00` | Main brand color, primary actions |
| `Brand/Accent Orange` | `#FF6A00` | Brighter accent, highlights |
| `Brand/Deep Orange` | `#D93600` | Strong emphasis, deep accent |
| `Brand/Secondary` | `#FFFAF8` | Soft orange-tinted surface |

## 2. Neutral

| Token | Hex | Usage |
|---|---|---|
| `Neutral/White` | `#FFFFFF` | Cards, inputs, inverse content |
| `Neutral/Background` | `#F3F3F3` | Page background |
| `Neutral/Surface Secondary` | `#E5E0D5` | Secondary surfaces, hover fills |
| `Neutral/Border` | `#D5CFC2` | Default borders |
| `Neutral/Border Strong` | `#A49B8C` | Emphasized borders |
| `Neutral/Black` | `#28231E` | Primary dark, default text |
| `Neutral/Deep Black` | `#1C1915` | Darkest tone, pressed dark states |

## 3. Heading Text

| Token | Hex | Usage |
|---|---|---|
| `Heading Text/Heading Primary` | `#28231E` | Main headings |
| `Heading Text/Heading Secondary` | `#39332C` | Subheadings |
| `Heading Text/Heading Tertiary` | `#554D43` | Minor headings |
| `Heading Text/Heading Hover` | `#C94300` | Heading hover state |
| `Heading Text/Heading Disabled` | `#A49B8C` | Disabled headings |

## 4. Body Text

| Token | Hex | Usage |
|---|---|---|
| `Body Text/Body Primary` | `#494239` | Default paragraph text |
| `Body Text/Body Secondary` | `#6D6459` | Supporting text |
| `Body Text/Body Tertiary` | `#867D70` | Captions, metadata |
| `Body Text/Placeholder` | `#9A9184` | Input placeholder text |
| `Body Text/Body Hover` | `#28231E` | Body text hover state |
| `Body Text/Body Disabled` | `#BEB6A7` | Disabled body text |

## 5. Interactive Text

| Token | Hex | Usage |
|---|---|---|
| `Interactive Text/Default` | `#28231E` | Nav items, menu items |
| `Interactive Text/Hover` | `#C94300` | Hover state |
| `Interactive Text/Active` | `#FF5A00` | Active / pressed state |
| `Interactive Text/Selected` | `#FF5A00` | Selected item |
| `Interactive Text/Disabled` | `#A49B8C` | Disabled state |
| `Interactive Text/Link` | `#FF5A00` | Links |
| `Interactive Text/Link Hover` | `#C94300` | Link hover |
| `Interactive Text/Inverse` | `#EFECE3` | Text on dark backgrounds |

## 6. Buttons

### Primary (orange)

| State | Text | Background |
|---|---|---|
| Default | `#FFFFFF` | `#FF5A00` |
| Hover | `#FFFFFF` | `#E64F00` |
| Active | `#FFFFFF` | `#C94300` |
| Disabled | `#867D70` | `#E5C7B6` |

### Black

| State | Text | Background |
|---|---|---|
| Default | `#FFFFFF` | `#28231E` |
| Hover | `#FFFFFF` | `#39332C` |
| Active | `#FFFFFF` | `#1C1915` |
| Disabled | `#867D70` | `#D5CFC2` |

### White

| State | Text | Background |
|---|---|---|
| Default | `#28231E` | `#FFFFFF` |
| Hover | `#28231E` | `#E5E0D5` |
| Active | `#28231E` | `#D5CFC2` |
| Disabled | `#A49B8C` | `#EFECE3` |

## 7. Icons

| Token | Hex | Usage |
|---|---|---|
| `Icon/Icon Primary` | `#39332C` | Default icons |
| `Icon/Icon Secondary` | `#867D70` | Subtle, supporting icons |
| `Icon/Icon Accent` | `#FF5A00` | Highlighted icons |
| `Icon/Icon Hover` | `#C94300` | Hover state |
| `Icon/Icon Disabled` | `#BEB6A7` | Disabled state |
| `Icon/Icon Inverse` | `#FFFFFF` | Icons on dark or orange fills |

## 8. Inputs

| Token | Hex | Usage |
|---|---|---|
| `Utility/Input Background` | `#FFFFFF` | Field fill |
| `Utility/Input Border` | `#BEB6A7` | Default border |
| `Utility/Input Hover` | `#867D70` | Hover border |
| `Utility/Input Focus` | `#FF5A00` | Focus border |
| `Utility/Input Disabled` | `#E5E0D5` | Disabled fill |

## 9. Utility

| Token | Hex | Usage |
|---|---|---|
| `Utility/Divider` | `#D5CFC2` | Dividers and separators |
| `Utility/Focus Ring` | `#FF5A00` | Keyboard focus outline |
| `Utility/Selection` | `#FFD1B3` | Text selection, selected highlights |
| `Utility/Overlay` | `#1C1915B3` | Modal and scrim overlay (`#1C1915` at ~70% opacity) |

## 10. Semantic

| Token | Hex | Usage |
|---|---|---|
| `Semantic/Success` | `#52A900` | Success states |
| `Semantic/Warning` | `#A92700` | Warning states |
| `Semantic/Information` | `#56767D` | Informational states |

---

## CSS custom properties

```css
:root {
  /* Brand */
  --brand-primary: #ff5a00;
  --brand-accent-orange: #ff6a00;
  --brand-deep-orange: #d93600;
  --brand-secondary: #fffaf8;

  /* Neutral */
  --neutral-white: #ffffff;
  --neutral-background: #f3f3f3;
  --neutral-surface-secondary: #e5e0d5;
  --neutral-border: #d5cfc2;
  --neutral-border-strong: #a49b8c;
  --neutral-black: #28231e;
  --neutral-deep-black: #1c1915;

  /* Heading text */
  --heading-primary: #28231e;
  --heading-secondary: #39332c;
  --heading-tertiary: #554d43;
  --heading-hover: #c94300;
  --heading-disabled: #a49b8c;

  /* Body text */
  --body-primary: #494239;
  --body-secondary: #6d6459;
  --body-tertiary: #867d70;
  --body-placeholder: #9a9184;
  --body-hover: #28231e;
  --body-disabled: #beb6a7;

  /* Interactive text */
  --interactive-default: #28231e;
  --interactive-hover: #c94300;
  --interactive-active: #ff5a00;
  --interactive-selected: #ff5a00;
  --interactive-disabled: #a49b8c;
  --interactive-link: #ff5a00;
  --interactive-link-hover: #c94300;
  --interactive-inverse: #efece3;

  /* Button: primary */
  --btn-primary-text: #ffffff;
  --btn-primary-bg: #ff5a00;
  --btn-primary-bg-hover: #e64f00;
  --btn-primary-bg-active: #c94300;
  --btn-primary-text-disabled: #867d70;
  --btn-primary-bg-disabled: #e5c7b6;

  /* Button: black */
  --btn-black-text: #ffffff;
  --btn-black-bg: #28231e;
  --btn-black-bg-hover: #39332c;
  --btn-black-bg-active: #1c1915;
  --btn-black-text-disabled: #867d70;
  --btn-black-bg-disabled: #d5cfc2;

  /* Button: white */
  --btn-white-text: #28231e;
  --btn-white-bg: #ffffff;
  --btn-white-bg-hover: #e5e0d5;
  --btn-white-bg-active: #d5cfc2;
  --btn-white-text-disabled: #a49b8c;
  --btn-white-bg-disabled: #efece3;

  /* Icons */
  --icon-primary: #39332c;
  --icon-secondary: #867d70;
  --icon-accent: #ff5a00;
  --icon-hover: #c94300;
  --icon-disabled: #beb6a7;
  --icon-inverse: #ffffff;

  /* Inputs */
  --input-bg: #ffffff;
  --input-border: #beb6a7;
  --input-hover: #867d70;
  --input-focus: #ff5a00;
  --input-disabled: #e5e0d5;

  /* Utility */
  --divider: #d5cfc2;
  --focus-ring: #ff5a00;
  --selection: #ffd1b3;
  --overlay: #1c1915b3;

  /* Semantic */
  --success: #52a900;
  --warning: #a92700;
  --information: #56767d;
}
```

## Notes

- `Neutral/Black` and `Heading Text/Heading Primary` share the same value (`#28231E`), as do `Neutral/Border` and `Utility/Divider` (`#D5CFC2`), and `Brand/Primary` with several interactive tokens (`#FF5A00`). Reference the semantic token in components rather than the raw hex so each can change independently.
- `Semantic/Warning` (`#A92700`) is close to `Brand/Deep Orange` (`#D93600`). Pair warnings with an icon or label so they are not confused with brand emphasis.
- This file was generated from the variables bound to node `2:2`. Variables defined elsewhere in the Figma file but not used on that node may not be listed.
