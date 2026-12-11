> Copied from the Style guide design system (version 1797001100-e97d) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# WorkdayPanels

Four picture panels for the Chapter 1 question "Who do you think it is?", one colleague's ordinary working day each, which are also the four choices.

## Use
- A `role="group"` labelled by the question (the screen's `<h1>`), holding four `<button>`s in the order Erica, Alex, Jamie, Ryan. One press chooses; not a radiogroup (there, arrow keys would select, and a selection here starts the feedback at once).
- Each button holds the person's picture (hidden from screen readers, `aria-hidden="true"` on its frame) and an IdBadge with their name and role, so the button's name is the person's name and whole role.
- The consumer provides the four pictures, each in depths at the picture's size: the room, the person, the person's glow, and optionally what stands in front of them (a desk), plus where the person stands (% across), which frames a narrow panel on them. Pictures and prompts: the course's `docs/pictures-ch1.md`.
- Replaces CharacterChoice (v2.15.0). The course draws it in its own CSS (`course.css`, `.t-wd`); no class in the bundle.

## Looks (board "Chapter 1 (redesign)", approved 5 Dec 2026)
- **Layout.** Side by side on a desktop and a tablet, 10px apart, `sf-radius-lg`, each as tall as the screen allows (the page never scrolls on a desktop); four bands on a phone, 6px apart, `sf-radius-md`. The tracks are shares of the width (`minmax(0, 1fr)`), so a wide badge can never push a panel off the screen.
- **The person introduced** has the wide panel (2.6 shares, 2 on a phone), at full strength; the others are narrow and dimmed by a scrim of `sf-marker-bg` at 38%. A narrow or short dimmed panel shows the name only (the role is still read).
- **While choosing** the four are equal, every badge shows its name and role, and the panels take the pointer: under it, or with keyboard focus, a panel lifts 4px with a 3px `sf-border-strong` ring (the focus style is the Style guide's, with its halo).
- **The choice** keeps a 3px `sf-border-strong` ring inside its edge, drawn over the picture, and the quiet tag "Your choice" (`sf-badge sf-badge--tag`) on its badge. The other three are not dimmed or marked.
- **After the choice** the four step aside for the FeedbackPanel: on its left on a desktop (1.4 : 1), above it on a tablet, and on a phone a row of four tiles 84px high pinned under the header, their tags as pills centred under them (12px), inside the screen. Badges show the name only.
- **The reveal** (on the name in C1-08): the revealed panel widens (2.2 to 0.7 shares) with the reveal ring (3px `sf-signal`, then 2px `sf-signal-edge`) and the badge "Her story follows" (`sf-badge` on `sf-bg-highlight`); the others are faded by the scrim at 45%, their badges kept at full contrast. At the last line (C1-09) the four are equal again and the ring stays.
- **The lens** (C1-07, "you can't tell by looking"): a magnifying glass (Lucide `search`, 128px, 84px on a phone, `sf-marker-ring` with an `sf-marker-bg` edge) passes once over the four, hidden from screen readers.
- **Motion** (medium; all of it still within 5 s; none under reduced motion; Pause holds it, Replay plays the picture's part again):
  - arrival: the four open like shutters from the middle, in turn: two covers of `sf-bg-canvas` part up and down (`sf-dur-story`, 120ms apart); a panel focused while it is still covered opens at once;
  - an introduction: the panel widens (`sf-dur-story`, the tracks easing to their new shares); nothing in the picture moves until it has. Then the picture pushes in flat to 103% (by 4.5s) and stays, the person steps forward from rest (rising 0.6% and growing to 102%) and settles (0.7 to 3.1s), one `sf-sun-400` glow over them (80% at its brightest, 1.6 to 3.0s, `sf-dur-light`), and the badge swings in on its clip (0.7 to 1.7s). Only the person moves on their own; no tilt or 3D;
  - the press: the choice lifts and its tag pops; a beat of 0.9s; the four fade out (0.17s) and rise back in at their new place (0.38s); 0.52s later the lens passes (2.6s);
  - "Any of them": the four badges lift together once (0.8s; not on the phone's tiles);
  - the reveal: the revealed panel widens; once it has, the person comes nearer (to 105%, settling at 103%, 0.7 to 3.1s), one glow (1.4 to 2.8s), the badge pops; at the last line the four ease back to equal widths.
- The panels widening animates the grid's tracks (a layout property); the course measures such a motion and records the numbers (about 59 fps on a desktop and 60 on a phone with the CPU slowed 6 times). The shutters are covers that part, never a clip; what hides the four for a moment finishes even while Pause holds the screen.
- Behaviour (locks, focus, what is read out, coming back): the course's `spec/behaviour.md`, section T07 (CC-01 to CC-07) and MO-10 to MO-12. Where the two differ, the spec is right.
