> Copied from the Style guide design system (version 1796220450-cdb5) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# Button

Pill buttons in three sizes: one **primary** per screen for the step forward, **secondary** for Back and alternatives, **quiet** for low-stakes actions, **hint** for optional help, **text** for a rare action that undoes progress.

## Use
- Primary (`sf-btn sf-btn--primary`): Next, Continue, Check answer, Resume, Start course. One per screen. `sf-btn--lg` (52px) on hero and result screens, default (48px) in the footer.
- Secondary (`sf-btn--secondary`): Back, Retake, Review answers. Beside a large primary, use `sf-btn--lg` too.
- Text (`sf-btn--text`, v2.5.2): Start over on course home. Plain words with a leading icon (`rotate-ccw`), underlined in `sf-border-control`, at least 44px high, the words in line with the button above. Never in a row with the main action; it sits under it. Hover: `sf-bg-hover` (on the HeroPanel `sf-bg-hover-on-soft`) and the underline in the text colour. Before v2.5.2 Start over was a secondary button beside Resume.
- Quiet (`sf-btn--quiet sf-btn--sm`): the Chapters button in the header, and other low-stakes tools.
- Hint (`sf-btn--hint sf-btn--sm`): Show a hint in the clue hunt. Never the main action.
- Arrows: trailing arrow on forward actions, leading arrow on Back: `sf-icon sf-icon--btn` (18px), stroke 2.4.
- Mobile modifiers: `sf-btn--collapse` makes a labelled button icon-only below 768px (wrap the text in `sf-btn__label`; it stays readable to screen readers). `sf-btn--block` makes the primary full width in the mobile footer (as in the mobile style frame).

## States
- Hover: primary darkens to `sf-water-700`; secondary fills `sf-bg-soft`; quiet border goes to `sf-border-control`.
- Focus: the shared ring (3px `sf-focus-outline` + yellow halo). Never remove it.
- Not available yet (Next before the task is done): `aria-disabled="true"` + `aria-describedby` pointing at the reason ("Find all 6 clues to continue."), and ignore clicks in script. Keyboard and screen-reader users can still reach it and hear why. Looks like `disabled`: `sf-bg-disabled` with `sf-fg-disabled` text (5.5:1).
- Use the real `disabled` attribute only for controls that are finished for good (answer options after checking).

## Copy
Sentence case, verb first, British English, no full stop: "Check answer", "Next question", "Retake assessment". Standard set: Start course · Resume Chapter N · Next · Back · Check answer · Next question · Continue · Retake assessment · Finish.

## Markup
`<button type="button" class="sf-btn sf-btn--primary">Next <svg …/></button>` — a real `<button>`, never a styled `<div>`. Icons get `aria-hidden="true"`.

## Hover (v1.3.1)
- Primary: `sf-btn-primary-hover`. Secondary (outlined): fills with `sf-bg-soft`; white would not show on a white bar or card. On the HeroPanel, where the secondary button is already white, it takes `sf-bg-canvas` and a 1px inner ring in `sf-border-strong`.
- Icon buttons fill with `sf-bg-soft` too; a pressed one (Mute on) and a pressed toggle (Subtitles on) lighten to `sf-btn-primary-hover`, like the primary button. An unavailable button (`aria-disabled`) does not react. No hover styles on touch devices (`hover: none`).

## States every control defines (v1.3.2)
This applies to every control in the system (buttons, icon buttons, toggles, vote buttons, answer options, inbox decisions, chapter rows, review rows, links), not only to Button. Hover bugs slipped through three times because states were defined one at a time from still pictures.

A control is not finished until all of these are decided and written down:

| State | What it must do |
|---|---|
| Rest | The look in the frames. |
| Hover | Look different under the pointer, on **every** background the control sits on (white bar or card, soft panel, hero, scene). A fill that equals the background is not a hover. With a hand cursor. |
| Focus | The shared ring, never removed. |
| Pressed / selected | The state fill. Decide its hover too: a pressed toggle lightens; a selected answer may stay as it is. |
| Unavailable | Not yet available (`aria-disabled`): the disabled look (`sf-bg-disabled`, `sf-fg-disabled`), a not-allowed cursor, and **no** reaction to the pointer. Finished for good (`disabled`: a checked answer, a cast vote): the marked or muted look, the default cursor, no reaction. Icon buttons are the one exception to the fill: they fade to 45% (they have no words to keep readable). |
| Marked result | Correct, incorrect, expected, your answer: colour **and** icon **and** hidden words, never colour alone. |
| Waiting | When the control waits for the Narrator it is `aria-disabled` and uses the unavailable look, with the reason in the footer status. |

- Check each state on the real backgrounds, not on the component's preview page alone. Example: a chapter row used to fill with the page colour (`sf-bg-canvas`) under the pointer, which shows in the white Chapters dialog and not at all on course home. Rows now fill with `sf-bg-soft`, and the current row (already soft) with `sf-water-200`.
- Words in a quiet state stay readable (4.5:1): use a muted colour, not an opacity fade.
- No hover styles on touch (`hover: none`).
- The course tests this: `test/states.cjs` moves the pointer over every control on every kind of screen and fails if a usable control looks the same under it (it compares the colour that is seen, so a fill equal to the surface behind counts as no change), or an unusable one reacts. A control may opt out only with a written reason in that file.
