> Copied from the Style guide design system (version 1796661927-c7b6) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# SpeakUpRoutes

Where a concern can go, and why it matters. From "You", three routes draw out one by one as they are named, each to its card. Then a **FactRing** fills to the share of frauds uncovered by a tip, and a row of colleagues lights under a shield. Chapter 8, lines C8-04 and C8-05. It replaces SpeakUpChannels.

## Use
- **Left: the map.** It holds:
  - "You": an accent disc with the `user` icon.
  - Three curved lines, an SVG with one path each. They land on each card's middle, measured, so they follow the cards' heights.
  - Three **route cards**: an icon (`user`, `users`, `phone`), the name as spoken ("Your manager", "People and Culture", "Speak Up hotline") and one line of detail (DxT draft).

  The hotline's card holds two dashed **placeholders** until Suntory supplies them:
  - its number, as a pill
  - its QR code, as a `qr-code` icon in a dashed square, with an `aria-label` saying what it will be
- **Right: the fact card**, on `sf-bg-soft`. It holds:
  - the **FactRing**: an SVG ring whose full track is `sf-bg-surface` (white: the soft card is already `sf-progress-track`'s colour), its fill in `sf-fg-accent`, and the figure counting up in the middle
  - the figure's words and "More than half of tips come from employees"
  - a `shield-check` and seven `user` icons, lit at "protects everyone", with their label
  - the source line ("Source: ACFE, *Occupational Fraud 2026: A Report to the Nations*")
- **It is passive: nothing to press.**
- **Desktop:** the subtitle bar sits under the map's column; in a window up to 800 px high each card takes its own height, and under 700 px the two plain routes drop their detail line. **Tablet:** one column, with the ring beside its words. **Phone:** the lines give way to a left rule, and the fact card is scrolled into view when it arrives.
- The course draws it in its own CSS (`course.css`, `.t-routes`, `.t-ring`). There is no class for it in the bundle.

## Looks and motion (board "Chapter 8", approved 6 Dec 2026)
- Each line draws at its name (`stroke-dashoffset`, `sf-dur-story`), and its card rises 14 px (`sf-dur-arrive`, from 0.3 s).
- With the third card, "You" swells once (`sf-dur-light`, from 1 s).
- **The fact**, at "Tips are the most common way":
  - the card fades in (`sf-dur-story`)
  - the ring fills over `sf-dur-light` while the figure counts up
- **"Protects everyone":** the people light one after another, 90 ms apart, and the shield turns green.
- Everything ends within 5 s of its phrase.
- **When nothing moves:** under reduced motion, in the fast mode and on a later visit, it shows the end state.
- Rules: `spec/behaviour.md`, SU-06.
