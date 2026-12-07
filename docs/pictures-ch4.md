# Chapter 4 pictures: Meet Erica

The two screens of Chapter 4 (`c4-meet` and `c4-trust`, template `meet`, rules ME-01 to ME-12 and MO-21; board "Chapter 4 (redesign)", approved 7 Dec 2026). Only one new picture was needed: the room. Erica is the E-01 cut-out (`erica-home.webp`), already its own picture; the slip, the badge and the cards are drawn by the course.

**Made by DxT on 7 Dec 2026** from the prompt below: `../Backgrounds/P4-01.jpg` (2128 × 912) and `segments P4-01.zip` (unzipped beside it). Kept as it came: three colleagues seen from behind, no wall calendar, the room of Chapter 5.

| In the course | From |
|---|---|
| `p401.webp` | the master as WebP (quality 86): c4-trust's picture, held nearer, and the chapter opening's (c4-intro) |
| `p401-far`, `-mid`, `-near.webp` | `python tools/scene-layers.py tools/layers/p401.json`: mid is the three colleagues and their chairs, near is Erica's own chair (`blue-office-chairs-1`); stacked at rest they match the master (99% of pixels within 7 levels) |
| `p401-far-soft`, `-mid-soft.webp` | the same tool's `soft` option (blur 7 px, colour premultiplied): c4-meet's focus pull cross-fades to them (MO-21) |

How it was used, decided on the board after the first prototype: Erica stands near the camera in front of her desk and chair, cut by the picture's foot at the thighs (the user: she "floated" when she stood on the floor, and was too small); the colleague of C4-03 is the man at the left desk (D2); the room goes soft at "This is Erica" and comes back at C4-03 (parallax C, chosen from three).

| Id | Screen | What it is | Stand-in | Key thing |
|---|---|---|---|---|
| P4-01 | c4-meet, c4-trust and the chapter opening (T02, board D4) | The Chapter 5 office by day, with colleagues working at the other desks, seen from behind or too far to recognise | (made) | none in the picture: Erica (E-01) stands in front of it |

`c4-trust` reuses P4-01, held nearer and sharp (the blur is c4-meet's alone); no new picture.

## The prompt, as given

### For the picture

- **Tool and style:** Grok, with `../Backgrounds/bg_ap-desk_v3.png` attached as the reference (the office of Chapters 4 and 5, so the learner knows the room again in Chapter 5's six moments). Write "soft 3D illustration, not photographic, the same style, light and colours as the reference".
- **Aspect:** set it to **2464 × 1108** if the tool allows it, or **21:9**, explicitly. With Auto, Grok copies the reference's shape and may pad grey bands.
- **Keep the room as it is:** the same window, plant, desks, chairs and Erica's desk at the right (monitor, letter tray with yellow folders, phone, mug). Chapter 5's moments happen at that desk.
- **People:**
  - two or three colleagues at the left and middle desks, seen from behind or from the side at a distance, faces turned away or too small to recognise;
  - none of them may look like Alex, Jamie or Ryan (Chapter 1's colleagues); no one stands where Erica will stand (about 52–70% across, the floor in front of her desk), and no one looks at the camera;
  - the colleague who speaks C4-03 is not shown: their bubble comes from the edge of the picture (board D2).
- **Leave out:** words, letters, numbers, logos, and any screen with something readable on it. Leave the wall calendar out of view (it is a Chapter 5 clue).
- **Keep clear:**
  - the area about 30–50% across and 10–75% down calm (Erica's badge and traits sit there on a desktop);
  - the top-left corner calm (the colleague's bubble);
  - the bottom fifth calm (the subtitle).
- **Segments:** after the picture, export its segments with **Download All** and save them as `../Backgrounds/segments P4-01`. The course may use them later for depth (`tools/scene-layers.py`); the build uses them (above).

### P4-01 · the office by day, colleagues at their desks

| | |
| --- | --- |
| Lines | C4-01 to C4-03; the VO script's direction: "Erica at her desk. Colleagues around her." |
| Erica | not in the picture: the course lays the E-01 cut-out over it (as built: near the camera at 74% across, cut at the thighs) |
| Mood | a calm, bright, ordinary working morning; everyone busy and at ease: the place where everyone trusts Erica |

Prompt:

> Soft 3D illustration, not photographic, in exactly the same style, lighting and colours as the attached reference image of an open-plan office. Keep the same room: the large window with the city at the left, the plant, the light blue walls, the desks with blue partitions and blue chairs, and the desk at the right with the white monitor, the grey letter tray with yellow folders, the desk phone, the pencil cup and the yellow mug. Add two or three office colleagues working at the desks on the left and in the middle: seated, typing or reading, seen from behind or from the side at a distance, faces turned away and not recognisable, business-casual clothes in muted blues and greys. Nobody stands in the open floor in front of the right-hand desk, and nobody looks at the camera. A calm, bright, ordinary working morning. No text, no letters, no numbers, no logos, nothing readable on any screen, no wall calendar. Keep the area left of centre and the bottom fifth of the picture calm and uncluttered. Wide 21:9 format, 2464 by 1108 pixels.

If a colleague turns towards the camera or the room changes, ask for an edit of the picture ("turn the person at the left desk away from the camera", "keep the right-hand desk exactly as in the reference") rather than a new one.
