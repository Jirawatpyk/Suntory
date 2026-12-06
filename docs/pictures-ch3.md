# Chapter 3 pictures: your desk on a busy morning

Chapter 3 (`src/data/ch3.js`, rules DK-01 to DK-14) has two new pictures, made by DxT with Grok on 5 Dec 2026 for the board "Chapter 3 redesign" (approved 6 Dec 2026). They replace `bg-your-desk.webp` and `bg-your-desk-wide.webp` (board D10): the chapter opening, the inbox and the key screen now show the same desk.

| Id | Screens | Master (in `../Backgrounds/`) | Segments | Tool | In the course |
|---|---|---|---|---|---|
| P1 | `c3-intro`, `c3-inbox`, `c3-key` | `P1 · the desk in three depths.jpg` (1920 × 864) | `P1 · the desk in three depths.zip` (unzip it first) | `python -I tools/c3desk-layers.py <P1 jpg> <segments> src/media/img` | `c3desk.webp` (the picture), `c3desk-far`, `-mid`, `-near.webp` |
| P2 | `c3-inbox` (request B's attachment) | `P2 · the attached letter.jpg` (1728 × 1152) | not used | scaled to cover 288 × 208, centred, WebP quality 88 | `c3-letter.webp` (shown 72 × 52) |

**Why not `tools/scene-layers.py`:** Grok gave no clean laptop or notebook piece for P1, so the near depth (the laptop, the mug, the plant, the notebook and pen) is what the far pieces (the wall, the floor, the skirting) and the middle pieces (the partition, the desk, the drawers) leave inside the desk top's area, found from seed points on each thing. `tools/c3desk-layers.py` does that for this one picture, as `tools/soft.py` is written for P8-01. Stacked at rest, the layers are the picture again (the tool checks it: no pixel off). It prints the laptop screen's box, `DESK.screen` in `ch3.js` (1311, 290, 308 × 205 in the picture's pixels), where the notifications pop out and the inbox window grows from.

What was kept and why (5 to 6 Dec 2026):
- **P1 replaces the old desk everywhere** (D10), so the opening and the inbox show one desk. Its crop on a tablet is `92% 50%`: the laptop and the mug stay in view.
- **No steam** (D9): the old c3-bridge's steam clip (MO-13) went with the old desk scene. The chapter's picture motion is the desk's depths and the dolly into the laptop.
- **P2 is a thumbnail only:** it shows there is a document, so "examine the supporting information" is concrete; its lines are abstract, with no words or numbers.

## For every picture
- Flat illustration in the course's style; say "not photographic".
- **No readable words, numbers, logos or brand marks anywhere.** The laptop's screen is blank: the course draws on it.
- After making a picture: Download All, and save the segments as a .zip beside the picture in `Backgrounds/`.

## P1: the desk in three depths

> Flat illustration in the same style as the reference image, a clean office desk seen from the front at seated eye level: a blue fabric partition behind the desk, a white laptop open with a plain light-blue screen, a yellow mug, a small green plant in a white pot and a closed notebook with a pen on the right of the desk, wooden drawers under the desk on the left, a light blue wall and a pale wooden floor on the left half of the picture with nothing on them. Soft even morning light, gentle shadows. The laptop screen is blank, plain and evenly lit, facing the viewer, with no text, icons or logos. No people, no words, no logos anywhere. Not photographic.

Reference: `Backgrounds/bg_your-desk_v2.png` (the old desk). Depths: far = the wall, the skirting and the floor; middle = the partition, the desk top and the drawers; near = the laptop, the mug, the plant, the notebook and the pen.

## P2: the attached letter

> Flat illustration in the same style as the reference image: a single printed business letter on plain white paper lying flat, seen straight from above, a company letterhead as a simple coloured band and a round logo shape at the top, a few rows of grey lines standing for text, a short table of grey bars in the middle standing for bank details, and a signature scribble at the bottom. The lines and bars are abstract shapes only: no letters, numbers or words anywhere, no real company or bank logo. Plain light background around the paper. Aspect ratio 3:2. Not photographic.
