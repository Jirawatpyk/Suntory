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
- Animate any property (decided by the user, 5 Dec 2026), with the `sf-ease-*` and `sf-dur-*` tokens, and only inside `@media (prefers-reduced-motion: no-preference)`.
  - A property other than `opacity` and `transform` (a size, grid tracks, a clip, a filter…) makes the browser lay out or paint every frame: measure it (`node tools/motion-fps.cjs <screen id>`, the CPU at normal speed and slowed 4 and 6 times) and put the numbers in the pull request. They are a record, not a gate: they never block a design (the user, 5 Dec 2026).
  - Whatever hides a control for a moment (a cover, a fade, a clip) finishes even while Pause holds the screen, so no control is held unseen.
- Never remove the focus style (3px `sf-focus-outline` plus the halo).
