# After Chapter 8 pictures: one per question, and the Final Takeaways

The Final Assessment's ten questions (`src/data/assessment.js`, rules QU-08 and QU-13) each have a picture of the situation, made by the user with Grok on 6 Dec 2026 (board "After Chapter 8" on the Design canvas, approved 6 Dec 2026). Each is seen in two depths (ScenarioCard, template `question`): the plate pushes in once, its key thing comes forward and glows once. The key thing is only what the scenario already says, never the answer.

| Id | Question | Key thing | Master (in `../Backgrounds/`) | Segments | Layers config | In the course |
|---|---|---|---|---|---|---|
| QP-01 | `a-q1` Finance | the clipboard and its two receipts | `QP-01.jpg` | `segments QP-01/` | `tools/layers/qp01.json` (`near_hull_seg`, `near_light_boxes`) | `qp01-far`, `-near`, `-glow.webp` |
| QP-02 | `a-q2` Treasury | the laptop with the email | `QP-02.jpg` | `segments QP-02/` | `tools/layers/qp02.json` | `qp02-far`, `-near`, `-glow.webp`, `qp02-bar.webp` |
| QP-03-2 | `a-q3` Warehouse | the delivery note on its clipboard | `QP-03-2 .jpg` (the second take; the file name has a space) | `segments QP-03-2/` | `tools/layers/qp03.json` (`near_hull`) | `qp03-far`, `-near`, `-glow.webp` |
| QP-04 | `a-q4` Marketing | the quotation on its clipboard | `QP-04.jpg` | `segments QP-04/` | `tools/layers/qp04.json` (`near_hull_seg`) | `qp04-far`, `-near`, `-glow.webp` |
| QP-05 | `a-q5` Procurement | the bid folders | `QP-05.jpg` (the first take) | `segments QP-05/` | `tools/layers/qp05.json` | `qp05-far`, `-near`, `-glow.webp` |
| QP-06 | `a-q6` IT | the login screen | `QP-06.jpg` | `segments QP-06/` | `tools/layers/qp06.json` (`near_within`) | `qp06-far`, `-near`, `-glow.webp` |
| QP-07-2 | `a-q7` Production | the maintenance invoice | `QP-07-2.jpg` | `segments QP-07-2/` | `tools/layers/qp07.json` (`near_light_boxes`) | `qp07-far`, `-near`, `-glow.webp` |
| QP-08-2 | `a-q8` People and Culture | the staff-record folders | `QP-08-2.jpg` | `segments QP-08-2/` | `tools/layers/qp08.json` | `qp08-far`, `-near`, `-glow.webp` |
| QP-09-2 | `a-q9` Sales | the two matching taxi receipts | `QP-09-2.jpg` | `segments QP-09-2/` | `tools/layers/qp09.json` (`near_light`) | `qp09-far`, `-near`, `-glow.webp`, `qp09-l.webp` |
| QP-10 | `a-q10` Supply Chain | the calendar with its marked days | `QP-10.jpg` | `segments QP-10/` | `tools/layers/qp10.json` | `qp10-far`, `-near`, `-glow.webp`, `qp10-cell-0` to `-8.webp` |

All ten are 1:1. Built with `python tools/scene-layers.py tools/layers/<id>.json` (two depths: no middle layer), then `python tools/qp-pieces.py` for the pieces of the three motions of their own (E12: q2's marked line lights, a see-through copy of q9's first receipt slides onto the second, q10's marked days light in turn). The configs set `"refine": 3`. Where Grok gave the key thing no clean segment, the layers tool takes it otherwise: a paper's white pixels (`near_light`, `near_light_boxes`), a clipboard's navy frame and the paper in it (`near_hull`, `near_hull_seg`), or only what lies in a box (`near_within`); see the tool's header.

What was chosen and why (6 Dec 2026, board decisions E8 and E12):
- **q3 and q5:** QP-03-2 is in the set's look; QP-05-2 has no set, so QP-05 stays. The other takes are kept in `Backgrounds/`, unused.
- **q1 and q7** keep the standard motion only: their own (the receipts lifted "to check"; the machine's light) pointed at the answer.
- The old `qp-purchase.webp` and `qp-login.webp` (made for the sample questions) were replaced by QP-04 and QP-06.

## The Final Takeaways (TK-01)

| Id | Screen | Key thing | Master (in `../Backgrounds/`) | Segments | Layers config | In the course |
|---|---|---|---|---|---|---|
| TK-01 | `t-takeaways` | the lit monitor with its approval screen (the checks and the yellow button) | `TK-01.jpg` | `segments TK-01/` | `tools/layers/tk01.json` (`near_within`) | `tk01-far`, `-near`, `-glow.webp` |

The office at the end of the day, lights low (the user, Grok, 6 Dec 2026; board "After Chapter 8", E15). 2128 × 912, the course's wide scenes' shape. Two depths, as the questions: the plate pushes in once (`sf-dur-drift`), the monitor comes forward and its glow comes up once (TK-02). The approval screen is drawn without words, so Chapter 3's approval card beside C9-03 is the one that reads. The closing screen (`z-closing`) has no new picture: it reuses Chapter 1's team area (`bg-team-area.webp`), where the course began.


## The prompts

**Rules for all ten**
- Set the aspect to **1:1 explicitly**, like the first two question pictures. (Auto copies the reference's shape and pads grey bands.)
- **Style:** the same soft 3D clay look as the two existing question pictures, not photographic.
  - Reference both: `Backgrounds/qp_purchase_final.jpg` and `Backgrounds/qp_login_final.jpg`.
  - The scene: a cream desk top, a navy fabric partition, a pale blue wall, rounded props, yellow as the one accent.
- **No readable words, numbers, logos or brand marks anywhere.** Documents, receipts and screens show soft grey lines only.
  - The course will be translated (Thai, Vietnamese), so a picture never carries text.
- **No people.** Objects only, as in the two existing pictures.
- **A test picture shows the situation, never the answer.**
  - Nothing in it may hint at the right choice: no ticks, no warning signs, no stamps.
  - The key thing is what the scenario already says.
- Nothing important within 8% of any edge. The key thing sits in the lower middle, where the frame keeps it on every screen.
- **After making each one:**
  - Download All, and save the segments as `segments QP-0N.zip` beside the picture in `Backgrounds/`.
  - The key thing (named in each prompt) must come out as **its own segment**: it is the part that comes forward and glows.
- **q4 and q6:** their segments were exported on 6 Dec (`QP-04.zip`, `QP-06.zip`).

## QP-01 · Finance · reviewing an expense claim (`a-q1`)
> 1:1, soft 3D clay illustration matching the reference images, not photographic. A tidy office desk top, cream surface, navy fabric partition behind, pale blue wall. In the middle of the desk, a navy clipboard holding an expense claim form (soft grey lines only, no text), and beside it two small white paper receipts with torn zigzag edges, slightly overlapping. A closed pen beside the clipboard. Soft daylight, gentle shadows, calm. No people, no words, no numbers.
- **Key thing:** the clipboard and the two receipts together.

## QP-02 · Treasury · changing supplier bank details (`a-q2`)
> 1:1, soft 3D clay illustration matching the reference images, not photographic. The same desk. A cream laptop, open, its screen showing an email window: a header bar, a round sender avatar, and grey lines of text, with one line in the middle softly highlighted in yellow. No readable text. A small potted plant at the side. Calm, soft daylight. No people, no words, no numbers.
- **Key thing:** the laptop with the email on its screen.

## QP-03 · Warehouse · confirming goods received (`a-q3`)
> 1:1, soft 3D clay illustration matching the reference images, not photographic. A warehouse receiving desk: in the background an empty wooden pallet on a pale floor, no boxes on it; in front, on the desk, a navy clipboard holding a delivery note (grey lines only). A roll of tape and a box cutter at the side. Soft light, calm. No people, no words, no numbers.
- **Key thing:** the clipboard with the delivery note. The empty pallet stays in the far layer.

## QP-05 · Procurement · a supplier connected to a colleague (`a-q5`)
> 1:1, soft 3D clay illustration matching the reference images, not photographic. A meeting-table top in the same style: three closed document folders fanned out side by side, one navy, one light blue, one yellow, each with a blank tab (no text). A pen and a glass of water beside them. Soft daylight, calm. No people, no words, no numbers.
- **Key thing:** the three bid folders.

## QP-07 · Production · signing off a service (`a-q7`)
> 1:1, soft 3D clay illustration matching the reference images, not photographic. In the background, a compact grey industrial machine with a round yellow indicator light, standing on a pale factory floor; in the foreground, on a small cream standing desk, a white invoice sheet (grey lines only) and a navy pen. Soft light, calm. No people, no words, no numbers.
- **Key thing:** the invoice sheet on the desk. The machine stays in the far layer.

## QP-08 · People and Culture · preventing ghost employees (`a-q8`)
> 1:1, soft 3D clay illustration matching the reference images, not photographic. The same desk: a neat stack of three staff-record folders (light blue, navy, white), slightly offset, with blank tabs, and a small desk lamp. Neutral and orderly. Soft daylight, calm. No people, no words, no numbers.
- **Key thing:** the stack of folders.
- This question has no scenario, so the picture must stay neutral: no warning signs, no locks, no money.

## QP-09 · Sales · duplicate travel claims (`a-q9`)
> 1:1, soft 3D clay illustration matching the reference images, not photographic. The same desk: two small white taxi receipts lying side by side, the same size and with the same pattern of grey lines (no readable text or numbers), as if they were twins. A small yellow toy-like taxi figure beside them. Soft daylight, calm. No people, no words, no numbers.
- **Key thing:** the two receipts together.

## QP-10 · Supply Chain · a pattern of unusual requests (`a-q10`)
> 1:1, soft 3D clay illustration matching the reference images, not photographic. The same desk: a navy desk calendar standing upright, its month page a grid of small squares with no numbers, several squares softly marked in yellow at irregular places across the month. A small toy-like delivery truck beside it. Soft daylight, calm. No people, no words, no numbers.
- **Key thing:** the calendar.

