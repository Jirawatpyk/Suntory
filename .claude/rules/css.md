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
  - Exception (decided by the user, 5 Dec 2026): a layout change an approved board shows as a smooth move (Chapter 1's panels widening, a grid track transition) may animate that property, when all of these hold: it is measured at 55 fps or more with the CPU slowed 6 times (Chromium, `Emulation.setCPUThrottlingRate`), with the numbers in the pull request; its spec rule names the exception; it is a short one-off move (within `sf-dur-story`), never a loop; nothing that hides a control (a clip, a cover) uses it. Everything else stays opacity and transform.
- Never remove the focus style (3px `sf-focus-outline` plus the halo).
