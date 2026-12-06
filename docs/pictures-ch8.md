# Chapter 8 pictures: the view through your own eyes

Chapter 8 (`src/data/ch8.js`, rules SU-01 to SU-10) has four new pictures, made by the user with Grok from these prompts on 6 Dec 2026 (board "Chapter 8" on the Design canvas, approved 6 Dec 2026). Three of them are seen in depths (DepthScene, template `pov`): the whole picture comes to life once and one **key thing** comes forward and glows (SU-01 to SU-04). The masters and their segments are outside the repo (`docs/sources.md`). Erica is never shown after the investigation: only her badge, her voice and her empty desk (board decision D1).

| Id | Screen | Key thing | Master (in `../Backgrounds/`) | Segments | Layers config | In the course |
|---|---|---|---|---|---|---|
| BG-09 | `c8-intro` | none (an opening is flat) | `BG-09.jpg` | not used | none: the master as WebP | `bg-corridor.webp` |
| P8-01 | `c8-notice` | the yellow folders in Erica's tray | `P8-01.jpg` | `segments P8-01/` (from `P8-01.zip`) | `tools/layers/p801.json`, then `python tools/soft.py src/media/img` | `p801-far`, `-there`, `-here` (each with a `-soft` copy), `-near`, `-glow.webp` |
| P8-02 | `c8-report` | the closed folder (its "Confidential" stamp is code) | `P8-02.jpg` | `segments P8-02/` (from `P8-02.zip`) | `tools/layers/p802.json` | `p802-far`, `-mid`, `-near`, `-glow.webp` |
| BG-03 | `c8-after` | her yellow lanyard and badge | `BG-03.jpg` | `segments BG-03/` (from `BG-03.zip`) | `tools/layers/bg03.json` | `bg03-far`, `-mid`, `-near`, `-glow.webp` |

All four are 2128 × 912 (21:9). Built with `python tools/scene-layers.py tools/layers/<id>.json`. The three configs set `"refine": 6`: Grok's segments are cut hard (alpha 0 or 1) and wander along soft edges, which showed as a torn edge once a layer moved over the one behind (the desk's far edge in P8-01, the folder's top in P8-02: UI review, 6 Dec 2026). The tool blurs each mask by 6 px and cuts it again at its middle, with about 2 px of anti-aliasing, so the outline is smooth and the layers still stack to the master at rest (99% of pixels within 6 levels). For P8-01, `tools/soft.py` then joins the middle layer and the folders into `p801-there`, keeps the front layer as `p801-here` (your own desk), and blurs a soft copy of each depth once, so the focus pull only cross-fades a sharp layer and its soft copy (SU-02). The working files `p801-mid` and `p801-front` are not kept.

What was kept and why (6 Dec 2026):
- **P8-01:** the folder is small across the room, so it pops to 110% from its own centre (`origin` in `ch8.js`) and its glow is the strongest of the chapter.
- **P8-02:** the investigator's face stays out of frame (no new character). The word "Confidential" is placed in the picture's own pixels by `pov.js`, so it stays on the folder at every crop and shows only with the folder.
- **BG-03:** the same desk and camera as BG-02 (Chapter 5), weeks later, cleared. The camera pushes in slowly towards the lanyard (dolly, SU-04).
- **The small pictures on the timeline** (CaseTimeline) are the Chapter 5 scenes, framed on what was seen in each moment (`POINTS` in `ch8.js`); no new picture.

## For every picture
- Set the aspect to **21:9 explicitly**. Auto copies the reference's shape and pads grey bands.
- Soft 3D illustrated style, like the course's other office pictures. Say "not photographic".
- **No readable words, numbers, logos or brand marks anywhere.** Screens face away, or are dark.
- Nothing important within 8% of any edge.
- No hands or arms coming in from the frame edges unless the prompt asks for them.
- After making each one: Download All, and save the segments as `segments P8-0N.zip` (or `BG-0N`) beside the picture in `Backgrounds/`.
- Make sure the key thing (named in each prompt) comes out as **its own segment**. It is the part that pops out and glows.

## BG-09: the corridor (chapter opening, `c8-intro`)

**Reference:** `Backgrounds/bg_team-area_v2.png` (the same building).

> 21:9, soft 3D illustrated style matching the reference image, not photographic. A quiet corridor in the same modern, unbranded Southeast Asian office as the reference: light blue walls, pale floor, a row of closed meeting-room doors with frosted glass panels on the right, a tall window at the far end with soft late-afternoon light falling across the floor, one plant. Nobody in the corridor. Calm and slightly hushed, a warm grade. No signs, numbers, words or logos anywhere (doors have no name plates). The vanishing point a little left of centre; the lower fifth calm floor.

## P8-01: the view over your desk to Erica's (`c8-notice`)

**References:** `Backgrounds/bg_ap-desk_v3.png` (the office) and `Characters/erica_master_v2.png` (Erica).

> 21:9, soft 3D illustrated style matching the reference images, not photographic. First-person view from a seated employee's desk in the same open office as the first reference. In the near foreground, out of focus: the edge of your own monitor at the left (its back to the camera), a white mug and a closed notebook on your desk along the bottom edge. Across the room, in the middle distance on the right third, the woman from the second reference (same face, glasses, bob haircut, navy cardigan, yellow lanyard) sits at her desk, turned three quarters away from the camera, working at her monitor (screen facing away). On her desk, a wire letter tray with one bright yellow folder lying on top, clearly separate from everything else. Mid-afternoon daylight from the windows on the left, one warm grade, a slightly muted mood. No other people. No words, numbers or logos anywhere. Erica and her desk stay between 55% and 85% of the width, her head at about 35% of the height.

- **Key thing (its own segment):** the yellow folder on her letter tray.
- **Layers:** far = the room; mid = Erica and her desk; near = your monitor edge, mug and notebook.

## P8-02: the investigator's table (`c8-report`)

**Reference:** `Backgrounds/bg_meeting-room_v2.png` (the room, without the people).

> 21:9, soft 3D illustrated style matching the reference image, not photographic. First-person view from a chair at a small meeting table in the same office building, a quiet private room with the blinds half closed and soft daylight. Across the table, a calm man in a light blue shirt and dark tie, seen only from the chest down, his face out of frame at the top: his hands rest folded on a closed navy folder on the table, a notepad and a pen beside it. Two plain white cups of water on the table. A plant in the corner, a blank wall. Quiet, reassuring, warm grade. No words, numbers or logos anywhere (the folder cover is plain). The folder and hands sit at the centre, from 40% to 62% of the width.

- **Key thing (its own segment):** the closed navy folder. The word "Confidential" is added in code, never in the picture.
- **Layers:** far = the room; mid = the man and the table; near = the folder.

## BG-03: Erica's desk, empty (`c8-after`)

**Reference:** `Backgrounds/bg_clue-desk_v1.png` (BG-02). Keep **the same camera, framing and furniture**, so it matches Chapter 5.

> 21:9, soft 3D illustrated style matching the reference image, not photographic. Exactly the same desk, room, camera position and framing as the reference image, but some weeks later in the early evening: the desk has been cleared. The monitor is switched off (dark screen), the letter tray is empty, no sticky notes, no mug, no pen pot, no notebook. The desk phone stays. The chair is pushed in neatly under the desk. The wall calendar has been taken down, leaving a bare pinboard. Lying on the desk in front of the keyboard: a yellow lanyard with a blank white card, loosely coiled. Cooler, dimmer evening light from the window, a quiet, restrained mood. Nobody in the picture. No words, numbers or logos anywhere.

- **Key thing (its own segment):** the yellow lanyard and its card.
- **Layers:** as BG-02 (far, mid, near), with the lanyard as its own near piece.
