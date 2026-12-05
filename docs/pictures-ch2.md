# Chapter 2 pictures: the fraud triangle

The two screens of Chapter 2 (`c2-triangle` and `c2-ask`, template `triangle`, rules CB-01 to CB-14 and MO-20) show one picture per side of the triangle (board "Chapter 2 (redesign)" on the Design canvas, approved 5 Dec 2026). Each picture has **one key thing** that comes forward (spot parallax, MO-20): the whole picture pushes in slowly, the key thing alone lifts out, then glows yellow once. The pictures were made by the user with Grok from these prompts on 5 Dec 2026; the masters and their segments are outside the repo (`docs/sources.md`).

| Id | Side | Key thing | Master (in `../Backgrounds/`) | Segments | Layers config | In the course |
|---|---|---|---|---|---|---|
| FT2-P | Pressure | the envelopes | `FT2-P.jpg` | `segments FT2-P/` (from `FT2-P.zip`) | `tools/layers/ft2-p.json` | `ft2-p-far`, `-near`, `-glow.webp` |
| FT2-O | Opportunity | the open drawer with the keys | `FT2-O.jpg` | `segments FT2-O/` (from `FT2-O.zip`) | `tools/layers/ft2-o.json` | `ft2-o-near`, `-glow.webp` |
| FT2-O-2 | Opportunity, the keys gone | (FT2-O's far layer) | `FT2-O-2.jpg` | none | none: the master as WebP (quality 86) | `ft2-o2-far.webp` |
| FT2-R | Rationalisation | the paper speech bubble | `FT2-R.jpg` | `segments FT2-R/` (from `FT2-R.zip`, plus `speech-bubble.png`, cut from the master's white: Grok gave no piece for it) | `tools/layers/ft2-r.json` | `ft2-r-far`, `-near`, `-glow.webp` |

Built with `python tools/scene-layers.py tools/layers/ft2-<x>.json`; only far, near and glow are kept (the middle layer is empty). Stacked at rest they match the master: 99% of pixels within 5 levels (P), 4 (O, R).

What was kept and why (5 Dec 2026):
- **FT2-P:** the first picture. Its calculator digits are tiny and accepted. A second try had a flat band across the bottom.
- **FT2-O and FT2-O-2:** kept, aligned within a few pixels. The keys are too small to come forward alone, so the near layer is the open middle drawer with the keys, and a box adds the keys, which have no segment.
- **FT2-R:** a Grok edit of the second try (below). The first try looked photographic.

The key thing's place on screen is the box in `src/data/ch2.js` (`spot.box`, fractions of the picture), kept in the central third so the side-by-side view and the phone's rows do not crop it.

## For every picture


- **Tool and style:** Grok, with `../Backgrounds/bg_your-desk_v2.png` attached as the reference: the same style lock as Chapter 7's pictures (VS-01 to VS-05).
- **Aspect:** set it to **3:2 (1536 × 1024)** explicitly. With Auto, Grok copies the reference's shape and pads grey bands.
- **Write:** "soft 3D illustration, not photographic".
- **Point of view:** first person: where the person would sit or stand, so the learner sees it as their own place, with nobody in it (GUIDE 09, 5 Dec 2026).
- **Leave out:**
  - people, hands and reflections of people;
  - words, letters, numbers, logos, and any screen with something readable on it.
- **Keep clear:**
  - the bottom fifth calm (the subtitle lies over it on a desktop);
  - the top-left corner plain (the side's name sits there when the three pictures stand side by side).
- **The key thing:**
  - inside the box given for it below;
  - with plain space around it, so it cuts out cleanly as its own layer;
  - in the central quarter of the width (about 38–62% across) and between 20% and 65% down, no wider than a quarter of the picture: the side-by-side view shows only the middle third of each picture, and the phone's answer rows only a band about 40% tall.
- **Segments:** after the picture, export its segments with **Download All**. Save them as `../Backgrounds/segments FT2-P` (FT2-O, FT2-R). `tools/scene-layers.py` builds the near layer (the key thing) and the far layer (the rest, filled in behind it) from the segments.

## FT2-P · Pressure

| | |
| --- | --- |
| Line | C2-02 "First, pressure. A debt, a target, a family emergency – something the person feels they can't share." |
| Key thing | a stack of unopened envelopes beside a calculator |
| Key box | 38–62% across, 38–66% down |

> 3:2 render, 1536 x 1024 (set the aspect to 3:2 explicitly). Rendering style: exactly the stylised 3D animated-film look of the reference image (soft simplified shapes, smooth matte materials, gentle even light, clean pastel colours); not photographic: no realistic textures, no film grain, no depth-of-field blur. Fill the whole frame edge to edge: no borders, bands or frames. Reference image: bg_your-desk_v2.png (for the look only, not the room). A small kitchen table at home, late at night, seen from the chair, as if you were sitting at it. A warm pool of light from a simple table lamp; deep blue night in the window behind. On the table, in the very centre of the picture: a neat stack of five plain unopened envelopes, slightly fanned, one with a plain orange band, next to a simple calculator. This is the one thing that stands out, with clear empty table around it. Everything else is quiet and soft: a mug, a folded pair of glasses, the back of a chair. No people, no hands. No words, letters, numbers or logos anywhere, not even on the envelopes. The bottom fifth of the picture and the top-left corner are calm and plain.

## FT2-O · Opportunity (two pictures)

| | |
| --- | --- |
| Line | C2-03 "Second, opportunity. A gap in a process. A check nobody does. A system one person controls." |
| Key thing | a ring of keys left in a filing cabinet's lock |
| Key box | 40–60% across, 30–58% down |
| Second picture | the same picture with the keys gone: the feedback takes the keys away (C2-09, "we can design our processes"). It is better than a filled-in layer. |

> 3:2 render, 1536 x 1024 (set the aspect to 3:2 explicitly). Rendering style: exactly the stylised 3D animated-film look of the reference image (soft simplified shapes, smooth matte materials, gentle even light, clean pastel colours); not photographic: no realistic textures, no film grain, no depth-of-field blur. Fill the whole frame edge to edge: no borders, bands or frames. Reference image: bg_your-desk_v2.png: use it as the office (the same desks, wall colour and window light). An empty open-plan office after hours, at dusk, seen from standing height as if you had just walked up to it: tidy desks, nobody there, monitors switched off and dark. In the centre of the picture: a pale grey metal filing cabinet, its top drawer slightly open, and a ring of four keys left hanging in its lock, catching the light. This is the one thing that stands out, against a plain wall. Calm, quiet, slightly cool light. No people, no hands. No words, letters, numbers or logos anywhere. The bottom fifth of the picture and the top-left corner are calm and plain.

**FT2-O-2 (edit of FT2-O):**

> The same picture, exactly the same in every other way: the ring of keys is gone from the lock and the top drawer is closed.

## FT2-R · Rationalisation

| | |
| --- | --- |
| Line | C2-04 "Third, rationalisation. The story people tell themselves. "I'll pay it back." "Everyone does it." "I deserve this."" |
| Key thing | a blank paper speech bubble stuck on a mirror |
| Key box | 38–62% across, 22–55% down (first try, 5 Dec: the bubble was 32–70% across and 14–63% down and looked photographic, so it is drawn again) |
| How the quotes appear | the course writes the three quotes onto the bubble as they are spoken, so it must be flat, facing the viewer and empty |

> 3:2 render, 1536 x 1024 (set the aspect to 3:2 explicitly). Rendering style: exactly the stylised 3D animated-film look of the reference image (soft simplified shapes, smooth matte materials, gentle even light, clean pastel colours); not photographic: no realistic textures, no film grain, no depth-of-field blur. Fill the whole frame edge to edge: no borders, bands or frames. Reference image: bg_your-desk_v2.png (for the look only). An office washroom seen straight on, from where you would stand at the basin: a wide mirror above a clean white basin, soft cool light, pale plain tiles drawn as soft simple shapes (no realistic tile texture, no shiny chrome: matte rounded taps). On the mirror, in the centre of the picture: one blank white paper speech bubble, stuck flat to the glass with a small piece of tape at its top, facing the viewer squarely, with a short tail at its lower left. The bubble is about a quarter of the picture's width (from 38% to 62% across): its tape at about 22% down and the tip of its tail at about 55% down, with plain mirror all around it. This is the one thing that stands out. The bubble is completely empty. The mirror shows only the tiled wall opposite: no person and no reflection of a person. No hands. No words, letters, numbers or logos anywhere. The bottom fifth of the picture and the top-left corner are calm and plain.

**FT2-R, the picture used (5 Dec): a Grok edit of the second try.** The first try looked photographic; the second, from the prompt above, was the right style but its bubble was 31–70% across and its taps were five colours. Attach the second try and ask:

> Exactly the same picture in every other way, same style, same light, same framing. Make the white paper speech bubble smaller: two thirds of its current size, keeping its centre exactly where it is now, with its tape and its tail scaled with it, so it spans only from about 37% to 63% of the picture's width. Make all five taps and handles the same soft matte pale grey-white, no colours. Keep the mirror, tiles and basin unchanged. No words, letters, numbers or logos anywhere.

The result is 34–67% across: Grok shrinks less than asked. Its segments have no piece for the bubble, so the near layer is cut from the bubble's white.

## No video

Chapter 2 needs no clip. The motion is the push and the one key thing coming forward, done by the course itself. The chapter opening keeps its flat push (MO-08).
