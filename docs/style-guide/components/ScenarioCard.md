> Copied from the Style guide design system (version 1796705097-1c14) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ScenarioCard

A Final Assessment question's case: the picture of the situation, the area on it, and the scenario under it. One key thing in the picture comes forward once. It is always something the scenario already says, never the answer.

## Use
- **The picture** has three layers, each the size of the whole picture, made with the course's `tools/scene-layers.py`:
  - **far:** the scene with the key thing filled out;
  - **near:** the key thing alone;
  - **glow:** the key thing's shape in `sf-signal`, grown and blurred.

  Stacked at rest they are the picture, framed square or wider (`cx`, `cy` give what stays in view).
- **The area chip** sits on the picture: the question's own area, as icon and name.
- **The scenario** is under the picture, in body text. A question with no scenario shows the picture and the question only.
- **What a picture may hold:**
  - no readable words or numbers; documents and screens are grey lines;
  - invented people only, and no brands.
- **Three questions add a small motion of their own** after the glow, from what the scenario says:
  - q2: the marked line lights;
  - q9: a see-through copy of the first receipt slides onto the second;
  - q10: the marked days light in turn.

  These motions end by 4.4 s. A motion that would point at the answer is not used.
- **Wide screen:** the card is on the left. **One column:** the picture is a band above the question, and gives up its room when the verdict opens.
- The picture is `aria-hidden`; the scenario is text.
- The course draws it in its own CSS (`course.css`, `.t-sc`); there is no class for it in the bundle.

## Looks and motion
- The plate pushes from 107.5% to 103%.
- The key thing pops forward and settles over 2.4 s.
- Its glow comes up once, for 1.4 s from 1.5 s.
- All at rest by 4.5 s. On a later visit, under reduced motion and in the fast mode, it is at rest at once.
- Rules: `spec/behaviour.md`, QU-08 and MO-01.
