> Copied from the Style guide design system (version 1796989306-6177) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ConcernMeter

Why people stay silent, and how low the bar to speak really is. The reasons arrive as weights; at "But" they fade, and a level meter comes down from "Proof", struck through, to "A reasonable concern", ticked. Then a seal: handled professionally and in confidence. Chapter 8, line C8-03.

## Use
- Left: the eyebrow, the title and three **weights** (ink tiles with a handle). Each holds a reason, spoken word for word ("Fear", "Embarrassment", "Loyalty"), and under it the learner's own doubt from the screen before, as a quote (DxT draft; hidden on a phone).
- Right, a card: an eyebrow naming what it measures ("What you need to speak up", a DxT draft), then the **meter**.
  - A pill track, its fill and a round knob in `sf-signal`, edged in `sf-signal-edge`.
  - Two levels beside it: the high one ("Proof") gets a strike and an `x` mark in the incorrect colours. The low one ("A reasonable concern") gets a `check` in the correct colour and a soft yellow ground.
- Under the meter: the **seal**, an ink pill with a lock.
- **Behind it all:** the previous picture's soft copy at 22%, so the doubts stay at your desk.
- **Accessibility:** the card's `aria-label` says the result ("What you need to speak up: A reasonable concern, not Proof"). The meter's track is hidden from screen readers.
- **Desktop:** the subtitle bar sits under the left column, so the meter's card keeps the whole height. **Tablet and phone:** one column, the weights first.
- The course draws it in its own CSS (`course.css`, `.t-bar`, `.t-meter`). There is no class for it in the bundle.

## Looks and motion (board "Chapter 8", approved 6 Dec 2026)
- Each weight drops in at its word (`sf-dur-arrive`). At "But you don't need proof" the weights are set down: `sf-bg-disabled` ground, `sf-fg-disabled` words (5.5:1), no shadow, over `sf-dur-story`. They are never faded, so their words stay readable.
- The fill and knob go from 84% to 30% (1.4 s, `sf-ease-in-out`). The strike draws over "Proof" (`sf-dur-word`, from 0.6 s), and its `x` pops in at 0.9 s.
- At "You only need a reasonable concern", the low level's tick pops in (`sf-ease-pop`) and its ground and ring come up. The seal pops in at "investigations are handled".
- Everything ends within 5 s of its phrase. The meter animates `height` and `bottom`: the course measures it (`tools/motion-fps.cjs`) and records the numbers.
- **When nothing moves:** under reduced motion, in the fast mode and on a later visit, it shows the end state.
- Rules: `spec/behaviour.md`, SU-05.
