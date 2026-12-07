> Copied from the Style guide design system (version 1796615691-8c72) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# DepthScene

A picture seen through the learner's own eyes, in depths. It comes to life once, slowly. One key thing comes forward and glows once at its phrase. Optionally the focus moves from over there to here. Chapter 8 uses it three times: the view across the office to Erica, the investigator's table, and Erica's empty desk.

## Use
- The picture comes in depths, each layer the size of the whole picture, made with the course's `tools/scene-layers.py` from the image model's segments.
  - **far**: the room.
  - **there** and **here**: what is over there, and your own desk in front.
  - **near**: the key thing alone.
  - **glow**: the key thing's shape in `sf-signal`, grown and blurred.

  Stacked at rest, they are the picture. For a focus pull, each of the far, there and here layers has a **soft** copy, blurred once by `tools/soft.py`. The focus never animates a blur.
- **The consumer provides:**
  - the layers
  - the picture's size in pixels and its crop (`object-position`)
  - the key thing's centre (`origin`) and the phrase it waits for
- **The words over the picture all come from the line as it is said:**
  - **thought notes**: white cards with a yellow edge (the first one accent). A note already said steps back once the next line starts: muted text, a quieter edge and shadow, its words still 4.5:1 (not faded).
  - a **SpeechBubble** from the speaker's side
  - an **echo**: a line said by someone not in the picture, italic, on a dark band, centred near the top
  - a **seal**: an ink pill with a lock

  Words on the key thing itself, such as Chapter 8's "Confidential" stamp, are code, placed in the picture's own pixels so they move with it. They show only with the key thing, never before it.
- The picture is `role="img"` with an alt text, and the screen's title is in a visually hidden `h1`.
- **Tablet and phone:** the picture is a band on top (4:3 on a tablet held upright, 3:2 on a phone), with the words under it in reading order.
- The course draws it in its own CSS (`course.css`, `.t-pov`). There is no class for it in the bundle.

## Looks and motion (board "Chapter 8", approved 6 Dec 2026)
- **Settle:** the plate goes from 107.5% to 103% over `sf-dur-drift`, and each layer drifts sideways by its depth.
- **Dolly**, for the empty desk: a slow push from 100% to 112% towards the key thing.
- A **long** scene stretches the settle or the dolly to `sf-dur-scene` (8 s): the view across the office and the empty desk.
  - It is held by the footer's Pause (WCAG 2.2.2): Pause stays shown while it moves, then gives way to Replay.
  - Every other cue still ends within 5 s of its phrase.
- **Key thing:** at its phrase it pops to 114% and settles at 110%, 1.2% up, with a soft shadow (`2 × sf-dur-story`). Its glow comes up once (`1.5 × sf-dur-light`, from 0.35 s).
- **Focus pull:** the sharp and soft copies cross-fade over 0.9 s. The side out of focus also dims a little. The key thing goes with the focus.
- **Words:** notes, the bubble and the echo rise 14 px (`sf-dur-arrive`, `sf-ease-pop`). The seal and the stamp pop in (`sf-dur-word`).
- **Dark register** (`data-theme="dark"`): a dusk wash over the plate. The key thing and its glow stay above it.
- **When nothing moves:** under reduced motion, in the fast mode and on a later visit, every state is there at once.
- Rules: the course's `spec/behaviour.md`, SU-01 to SU-04 and MO-01.
