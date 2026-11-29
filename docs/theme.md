# Theme

`src/theme.css`

## Registered colours resolve light-dark() on the theme element

Registered colours resolve light-dark() on the theme element. Text boxes use a light color-scheme in both modes and still receive the dark-mode values, and the accent text can be derived from the chosen accent.

## The DS adapter

Keep all --ds-* references in this section. Reapply `.solid-theme` at an independently themed boundary to resolve aliases against that boundary's host tokens. Override on the same element.

The remaining values give the look: black or white surfaces, one accent colour, flat chrome, Segoe type in light weights for display sizes, and short exponential motion. Values that fall short of WCAG AA contrast in the original (subtle text, white on cyan) are adjusted.

## The accent and its text shade

The accent as a fill (buttons, tiles) with readable text on it, and as text or thin lines on the page. The text shade follows the fill: darker on a light page, lighter on a dark one, keeping at least 4.5:1.
