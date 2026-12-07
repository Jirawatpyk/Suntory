---
paths:
  - "src/js/**"
  - "src/index.html"
---

# Screens and templates

- A screen is a template name plus data from `src/data/`. Templates hold layout and behaviour, never wording. Each template documents the data it takes in a comment at the top of its file.
- Build with the Style guide's classes and tokens; don't hand-build a control or draw an icon the Style guide has. Icons are Lucide (the Style guide's set) as inline SVG from `src/js/icons.js`; no emoji, no icon font.
- No requests to the internet: fonts, icons and media all ship in the package.
- Accessibility (WCAG 2.1 AA) is part of done:
  - native elements (`<button>`, `<a>`, `<dialog>` with `showModal()`), `role="radiogroup"` for answers that are chosen and then checked (the assessment questions); answers that answer on one press stay a group of buttons, so an arrow key never answers by accident (CB-06 on c2-ask, WorkdayPanels on c1-who; kept on 7 Dec 2026);
  - one `<header>`, one `<main>`, one `<footer>` and exactly one `<h1>` per screen; on a screen change focus goes to the `<h1>`;
  - never lose focus: when a control changes or disappears, move focus to its result;
  - a control that isn't available yet uses `aria-disabled="true"` plus `aria-describedby` with the reason, not `disabled`;
  - state shown by colour or icon also gets hidden words; text that appears after an action is read out through the course's one live region;
  - targets at least 44 × 44 px.
- Sound never carries meaning alone, nothing plays before the learner starts the course, and every voiced line has a subtitle.
- Reference window sizes: 1280 × 720, 768 × 1024, 390 × 664. After building or changing a screen, run `ui-reviewer` and `a11y-reviewer`.
