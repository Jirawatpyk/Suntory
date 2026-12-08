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

## E-07: Erica at the end of Chapter 3

**Why (8 Dec 2026, the user's choice):** `c3-key`'s last phrase ("Now, meet someone everyone trusted to do these checks") brings Erica in where the approval card was (DK-13). Until now that is the E-01 cut-out (`erica-home.webp`), so the learner saw the same picture in the same place on four screens in a row: `c3-key`, the Chapter 4 opening, `c4-meet` and `c4-trust`. The last two keep E-01 by design (the Chapter 4 board: one person in one room, the room dimming round her), and the opening's picture is also the start gate's "Welcome back" picture, so the one to change is `c3-key`'s.

**Why not a picture the course already has:** E-04, E-05, E-06 and the phone pose (E-02) each belong to one of Chapter 5's moments, and Chapter 8's timeline recalls those moments by the same poses; used earlier, they would lose that. E-06 and E-02 also read uneasy, and the course home still (`erica-hero.webp`) is E-01 with the folder moved.

| | |
| --- | --- |
| Screen | `c3-key` (template `routine`), `next.img` in `src/data/ch3.js` |
| Line | C3-09: "Now, meet someone everyone trusted to do these checks." |
| Pose | standing, a small stack of document folders held against her chest with both arms, a warm, confident small smile, looking at the viewer: the trusted colleague who does the checks, before we know her story |
| Not | a wave or a raised hand (the arms would make the cut-out wide), anything uneasy, a pose of Chapter 5 (E-02, E-04 to E-06) |
| Made | by DxT in Grok on 8 Dec 2026: `../Characters/erica_e07_v1.png` (1152 × 1728, already a transparent cut-out), in the course as `erica-e07.webp` (cropped to her, 381 × 1454, WebP quality 88) |

### The prompt

Grok, in the Erica chat of the Character Bible & Prompt Pack (its Erica tab): attach **the Grok master** (never a later pose), use the pose template, and paste **Lock block v2** at the end, unchanged.

> Using the attached image of Erica, create a full-body image of the same character standing relaxed, facing the camera, holding a small stack of three plain document folders against her chest with both arms, with a warm, confident small smile, looking at the viewer. Plain light-grey background (#E8EEF0), no text, no logos, nothing written on the folders, portrait 2:3, highest resolution.
> [Lock block v2]

If her face or outfit drifts, reply: *Keep her face, hair and outfit exactly as in the reference image. Only change the pose.* If the folders show writing: *Make the folders plain, with nothing written on them.*

### Into the course

1. Save the master as `../Characters/erica_e07_v1.png` and log it in the Character Bible's asset tracker.
2. Cut it out (transparent background) as E-04 to E-06 were: crop to her, **1454 px high** (the width follows the pose; keep it near E-01's 420 px), WebP, as `src/media/img/erica-e07.webp`.
3. In `src/data/ch3.js`, set `c3-key`'s `next.img` to `media/img/erica-e07.webp`.
4. Check `c3-key` at 1280 × 720, 768 × 1024 and 390 × 664: she rises where the card was, her head in view below the header, the subtitle clear (DK-13), and nothing else moves. Run `tests/morning.spec.cjs` (Chapter 3) and `tests/ending.spec.cjs` (the Final Takeaways reuse `c3-key`'s card) in the three browsers.
