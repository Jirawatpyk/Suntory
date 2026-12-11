> Copied from the Style guide design system (version 1796989306-6177) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# SpotPicture

A picture whose one key thing comes forward: the whole picture pushes in, flat, and only the thing the line is about lifts out of it and glows once (spot parallax). Chapter 2 uses it for each side of the fraud triangle.

## Use
- The picture comes in depths, each layer the whole picture's size, made with the course's `tools/scene-layers.py` from the image model's segments: **far** (the picture with the key thing's place filled in), **near** (the key thing alone, on transparency) and **glow** (the key thing's shape in `sf-sun-400`, grown and blurred). Stacked at rest they are the picture.
- The consumer provides the three layers and the **box**: where the key thing lies in the picture, as fractions `[left, top, right, bottom]`. The layers sit in a frame that covers the space it is given and is placed so the box stays in view (a narrow view keeps the box in its middle). The key thing should be drawn in the middle third of a 3:2 picture, between 20% and 65% down, so the narrow views keep it.
- Optionally the words said "inside" the picture (Chapter 2: the three quotes on the speech bubble) sit in their own box on the near layer, so they move with it.
- Hidden from screen readers (`aria-hidden`, empty `alt`): the words around it carry the meaning. Until a picture exists the course draws a placeholder: a hatched panel with its id and a dashed box where the key thing will be, which moves as the key thing would.
- The course draws it in its own CSS (`course.css`, `.t-spot`); no class in the bundle.

## Looks and motion (board "Chapter 2 (redesign)", approved 5 Dec 2026)
- At rest: the picture as made. Medium motion, played once as its line starts; all of it still within 5s; none under reduced motion; Pause holds it, Replay plays it again.
- **Push**: the whole picture from 100% to 103%, flat, over `sf-dur-drift` (4.5s), centred on the key thing.
- **Lift**: 0.25s in, the near layer alone rises to 107.5% and 1.3% up, settling at 105% and 0.9% up by 2.65s; a soft shadow of its own shape (black, blurred, 42%) appears under it.
- **Glow**: once, from 2.45s for 1.3s, up to 95% and gone (`sf-ease-in-out`). One yellow thing on the screen at a time.
- **Taken away** (the Chapter 2 payoff): the near layer lifts 11% further, grows to 110% and fades out over `sf-dur-light`; on a later visit it is simply gone. The far layer then shows the place without it: for the keys in the drawer, a second picture with the keys gone.
- No tilt, no 3D, nothing follows the pointer.
- Rules: the course's `spec/behaviour.md`, MO-20 (and CB-02, CB-10).
