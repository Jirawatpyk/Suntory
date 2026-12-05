# Chapter 1 pictures: four working days

The choice screen (`c1-who`, template `character`, rules CC-01 to CC-07 and MO-10 to MO-12) shows four panels, one person's working day each (board "Chapter 1 (redesign)" on the Design canvas, approved 5 Dec 2026). The pictures were made by DxT with Grok from these prompts on 5 Dec 2026; the masters and their segments are outside the repo (`docs/sources.md`).

| Id | Person | Scene | Master (in `../Backgrounds/`) | Segments | Layers config |
|---|---|---|---|---|---|
| C1-E | Erica | Finance desk (remade standing, D8) | `C1-E_v2.jpg` | `segments C1-E2/` (from `C1-E_v2.zip`) | `tools/layers/c1e.json` |
| C1-A | Alex | A customer's shop | `C1-A.jpg` | `segments C1-A/` | `tools/layers/c1a.json` |
| C1-J | Jamie | Procurement, samples table | `C1-J.jpg` | `segments C1-J/` | `tools/layers/c1j.json` |
| C1-R | Ryan | Payroll desk | `C1-R.jpg` | `segments C1-R/` | `tools/layers/c1r.json` |

The character references given to Grok were `Characters/erica_master_v2.png`, `alex_master_v1.png`, `jamie_master_v1.png` and `ryan_master_v1.png`.

## Rules for all four

- Aspect ratio **16:9**, set explicitly (Auto copies the reference's shape and pads grey bands).
- Style of `Characters/lineup_v1.png`: soft 3D illustrated, warm office light. Say "not photographic".
- **The same for all four** (so nothing marks anyone out): mid-morning daylight, the same warm grade, the same level of detail, a warm relaxed natural smile, a softly blurred colleague or two in the background, a modern Southeast Asian workplace, current and unbranded.
- The person **waist up, standing, centred**, turned three quarters to the camera, an ordinary moment. Same yellow lanyard with a blank white card as in the master. Hands visible, nothing hidden.
- **One modest prop that says the job**, with the same weight in every picture: none is a clue.
- **Safe area:** the person's head and body inside the middle 30% of the width; the top of the head at about 18–22% of the height, the chin above 50%. The panel crops hard: a narrow panel shows about 30% of the width, a phone band shows a strip from about 15% to 60% of the height.
- Nothing important within 10% of any edge. The lower fifth stays calm: the course's ID badge sits there.
- **No readable words, numbers, logos or brand marks anywhere** (papers, screens, packaging, signs). Screens face away from the camera.
- After it is made: Download All, and save the segments as `segments C1-X.zip` beside the picture in `Backgrounds/`.

## Prompts

Each prompt starts with the same block:

> 16:9, soft 3D illustrated style matching the reference image, not photographic. A modern, bright, unbranded office in Southeast Asia, mid-morning daylight, one warm grade. The person from the reference image (same face, hair, clothes and yellow lanyard with a blank white card), standing waist up at the centre of the frame, turned three quarters to the camera, with a warm, relaxed, natural smile; hands visible. One or two colleagues softly blurred in the background. No words, numbers or logos anywhere; any screen faces away. Keep the person inside the middle third of the frame, the top of the head at about 20% of the height, nothing important near the edges, the lower fifth calm.

Then one line for the place:

- **C1-E (Erica, Finance; reference `erica_master_v2.png`):** At her desk in the finance team's area: one paper tray with a few plain documents, two monitors angled away, a mug, a small plant.
- **C1-A (Alex, Sales; reference `alex_master_v1.png`):** Visiting a customer: the aisle of a neighbourhood convenience store, shelves of plain unbranded bottles and cans, a tablet in one hand (screen facing him).
- **C1-J (Jamie, Procurement; reference `jamie_master_v1.png`):** Beside a meeting table with a few plain unbranded product samples and a closed folder with a blank cover; tidy warehouse shelving softly blurred through a glass wall.
- **C1-R (Ryan, Payroll; reference `ryan_master_v1.png`):** At his desk in a quiet office corner: a monitor angled away, a headset, a coffee cup, and on the wall behind a planner board of coloured blocks with no numbers or writing.

## C1-E remade (5 Dec, D8)

The first C1-E had Erica seated and typing beside an in-tray of papers, the only one of the four in such a pose: with her spoken line about invoices it read as a tell (GUIDE 08). Remade with two references, `Characters/erica_master_v2.png` (the person) and the first `Backgrounds/C1-E.jpg` (the room). Saved as `Backgrounds/C1-E_v2.jpg` with `C1-E_v2.zip`; its layers are `tools/layers/c1e.json` (the first C1-E is kept in `Backgrounds/` but not used).

> 16:9, soft 3D illustrated style matching the reference images, not photographic. The same finance office as the second reference image (same room, window light, desks and blurred colleagues), mid-morning daylight, one warm grade. The woman from the first reference image (same face, glasses, bob haircut, navy cardigan, white blouse, yellow lanyard with a blank white card), standing waist up behind her desk at the centre of the frame, turned three quarters to the camera, with a warm, relaxed, natural smile, both hands resting lightly on the edge of the desk, not typing. On the desk: one monitor angled away from the camera, a white mug, a small plant, one closed folder with a blank cover. No stacks of paper, no in-tray, no calculator. One or two colleagues softly blurred in the background. No words, numbers or logos anywhere. Keep her inside the middle third of the frame, the top of her head at about 20% of the height, nothing important near the edges, the lower fifth calm.

## Rebuilding the layers

Each picture is cut into depths with `tools/scene-layers.py`: `far` (the room, with the person's place filled in), `near` (the person, who steps forward when introduced), `front` (what stands before them, a desk or a table, over the person; none for Alex) and `glow` (the person's shape in `--sf-sun-400`, `#ffd84a`, grown and blurred, laid over them with a screen blend).

1. Unzip the segments zip beside its master in `Backgrounds/` (folder names as in the table).
2. In the config, `near` lists the person's segments and `front` what stands before them; `mid` stays empty.
3. `python tools/scene-layers.py tools/layers/c1e.json` (and so on) writes `c1e-far.webp`, `c1e-near.webp`, `c1e-front.webp` and `c1e-glow.webp` into `src/media/img/`. The `-mid.webp` it also writes is empty: delete it. Stacked at rest the layers are the master again; on 5 Dec 2026 the tool reported a mean difference of 1.34 (Erica), 1.41 (Alex), 1.33 (Jamie) and 1.25 (Ryan) levels out of 255.
4. `src/data/ch1.js` names the layers of each person's `scene`, and `x`, where the person stands (% across), which frames the narrow panels on them.

## Open points

- **C1-J, Jamie's lanyard card** (UI review, 5 Dec 2026): the blank white card on her lanyard shows beside the course's ID badge at 768 and 1280 px when the four are equal, so it can read as a second badge. A layout change would not fix it (the badge sits where the panel needs it); if it is to go, the picture is made again with the card turned in or hidden by her arm, then its layers rebuilt as above. Waiting for the user's decision.
