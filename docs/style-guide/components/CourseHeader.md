> Copied from the Style guide design system (version 1796825966-5ef1) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# CourseHeader

The 72px top bar. Course home shows the logo slot, the course name, Leave course and Help; story screens show Chapters, the chapter eyebrow and title, one status element and Help; the questions show their title, the steps, Leave course and Help; the result and Review answers use the story header (v2.22.0): Chapters, the eyebrow and title, the ReviewRail in the review, and Help.

## Use
- Gutter: 28px on story screens; `sf-header--page` (40px, wider gaps) on course home and assessment.
- Left: `Chapters` button (`sf-btn--quiet sf-btn--sm`, opens the chapter list dialog) or the logo slot on home, followed by `sf-header__title` with the course name and `sf-header__subtitle`.
- Middle: `sf-eyebrow` "Chapter 5 of 8 · Clue hunt" in `sf-fg-accent`, then the chapter title (17px, 800). Join the words of each part with non-breaking spaces (`Chapter&nbsp;5&nbsp;of&nbsp;8`), so a narrow screen only breaks at the middle dot.
- Right: one status element (clue counter, or the assessment steps), then **Leave course** (`log-out` icon button; only where there is no Chapters button: course home and the questions; not on the start gate. On the result and the review it is in the Chapters menu, v2.22.0) and **Help**, always last.
- Mobile: the bar grows to two rows; a progress bar or steps take the full second row.
- Logo: use Suntory's official file when supplied. Until then keep the dashed `sf-logo-slot`; never draw a logo.

Dark register: same layout, `sf-bg-chrome` turns night-800 automatically.

## Mobile
- Course-home header: logo slot, Leave course and Help on the first row, course name and subtitle on the second, full width.
- One header per screen: it is the page's banner landmark (two appear in this preview only to show both variants).

## Phone, story screens (v1.3.1)
Two rows: Chapters and Help on the first, "Chapter N of 8" and the title on the second, so a long chapter title is never squeezed between two buttons.
