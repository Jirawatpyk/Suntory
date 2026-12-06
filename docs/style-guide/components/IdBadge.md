> Copied from the Style guide design system (version 1796543613-443f) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# IdBadge

A colleague's ID badge on a picture panel: a white card on a small yellow clip, with the person's name and their role, the department on its own line.

## Use
- Inside each WorkdayPanels button, at the foot of the panel and centred (on a phone, at the left of the band, centred on its height, the card at most 46% of the screen's width).
- Markup: a card holding the name and the role; the role's department follows on its own line. A visually hidden ", " goes between name and role and before the department, so a screen reader hears "Erica, Senior Accounts Officer, Finance" and no separator dangles on screen.
- Tags ride on top of the card (`sf-badge sf-badge--tag` "Your choice", `sf-badge` "Her story follows"), centred above it; on a phone's band, on the same row at the band's right edge, the card staying at its left (the user, 5 Dec 2026); never on the picture's corners; they are `aria-hidden`, the button carries hidden words instead (", your choice", ", it was Erica").

## Looks
- Card: `sf-bg-surface`, radius 10px, `sf-shadow-md`, padding 9px 14px 8px; name 17px / 800, `sf-fg-default`; role 12.5px / 1.3, `sf-fg-muted`.
- Clip: 22 × 12px, `sf-signal` with a 2px `sf-signal-edge` border, overlapping the card's top edge by 5px; not shown on a phone.
- Smaller where the panel is: in a panel under 190px wide, or under 96px high, outside the choice, the name only (15px), the role still read. While a person is introduced the badges follow who it is, not the panel's width: theirs has the whole card, every other only the name, from the cue on, so nothing on a badge changes half way through a widening. After the choice the name only (15px; 12px on a phone's tiles).
- Motion: it swings in on its clip when its person is introduced, once their panel has widened (1s, from 0.7s); the four lift together once at "Any of them"; none under reduced motion.
- Not CharacterTag: that is the name tag beside a character on a story scene (Chapters 4 and 6).
