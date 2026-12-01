---
paths:
  - "src/css/**"
---

# CSS

- `src/css/tokens.css` and `src/css/components.css` are copies of the Style guide (design system: `tokens.css` and `components/bundle.css`). Never edit them here; a hook blocks it. To take a newer Style guide, run `/sync-style-guide`.
- The Style guide's written rules are in `docs/style-guide/` (`README.md`, `tokens.md`, `components/<Name>.md`): read the page of a component before styling it.
- Course-only CSS goes in `src/css/course.css`. Before adding a rule there, check whether a Style guide class already does it.
- Use the semantic `sf-*` tokens (`var(--sf-bg-surface)`, `var(--sf-fg-muted)`, `var(--sf-space-4)`…), never raw hex, rgb or primitive tokens (`sf-ink-*`, `sf-water-*`). A hook warns on raw hex.
- Lay out siblings with flex or grid `gap` from the `sf-space-*` steps, not margins.
- Responsive, not scaled: no `transform: scale()` on the stage; text must reflow at 200% zoom. Mobile breakpoint is written `@media (max-width: 767px)` (custom properties can't be read in media queries).
- Animate only `opacity` and `transform`, with the `sf-ease-*` and `sf-dur-*` tokens, and only inside `@media (prefers-reduced-motion: no-preference)`.
- Never remove the focus style (3px `sf-focus-outline` plus the halo).
