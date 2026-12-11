> Copied from the Style guide design system (version 1796989306-6177) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# MeetScene

Chapter 4's introduction of Erica: the office she works in, in depths, with Erica near the camera; the room goes soft while she is introduced and comes back sharp when a colleague speaks. Its second screen holds the same office nearer and sharp, for the lesson.

## Use
- Two screens of one template (`meet`), told apart by `part`: **meet** (C4-01 to C4-03) and **trust** (C4-04, C4-05).
- **The picture** is P4-01 (the Chapter 5 office by day, three colleagues at their desks seen from behind), in depths made with the course's `tools/scene-layers.py`:
  - **far**: the room;
  - **mid**: the colleagues and their chairs;
  - **near**: Erica's own chair, in front of her.

  The depths sit on a plate of the picture's own shape that covers the scene, so they and Erica agree at every cut. For the focus pull, far and mid each have a **soft** copy, blurred once by the same tool (`soft`). The focus never animates a blur.
- **Erica** (the `erica-home` cut-out) stands near the camera in front of her desk and chair, cut by the picture's foot at the thighs, so she never stands on a floor she could float above. Her place is given in the picture's own units (centre, foot, height).
- **What arrives, on the meet screen:**
  - her IdBadge beside her, at her left, ending before her (36% of the scene from the right);
  - the TraitTags under it, in the same place, each on its words;
  - a SpeechBubble for each speaker: Erica's beside her, the colleague's just above the man at the left desk. Each bubble's sharp corner points to its speaker.
- **What arrives, on the trust screen:** an ApprovalSlip, the LessonCard and a WatchList, in one column at the left (39% of the scene wide), sharing both edges.
- Nothing at her desk pops or glows: her wall calendar and her letter tray are Chapter 5's clues.
- **The consumer provides:**
  - the layers, the picture's size in pixels and the share across it to keep in view (`cx`);
  - Erica's place (`who.at`);
  - the line that starts the focus pull and the line that ends it;
  - the badge, the slip's rows, the watch points and the cues they wait for.
- The picture is `aria-hidden`; the screen has one text alternative of the picture, then each line as "Speaker: text", with what is shown only on screen read after its line ("On screen: …").
- **Tablet held upright** (768–1023px): a 4:3 picture (1:1 from 900px high) with Erica at about two thirds across, the badge and traits at the left, the subtitle under the picture. The colleague is outside this cut, so his bubble's corner points to the picture's left edge.
- **Tablet held wide** (768–1023px wide and wider than tall, from 560px high; v2.23.1): the desktop's layout, a 2.22 picture with the subtitle under it, as a story scene there. What is laid over the picture is placed in the picture's own box, so a subtitle that docks or comes back moves none of it. The traits sit a step lower (51% down) and the trust screen's column is 44% wide, so the slip's rows stay on one line. On a small picture (under 376px high: a window 768–1023px wide held wide, from 560px high, v2.23.1) the IdBadge is compact (padding 10px 12px 9px, the name 18px, the role and the years 13px), and so are the ApprovalSlip, the LessonCard and the WatchList (their pages). Under 560px high, held wide, the tablet's layout stays for now: no layout fitted every check there, and a course-wide rule for short windows is the open question.
- **Phone:** the picture (4:3; the trust screen 2:1), the subtitle, then what arrives, in one column. The badge stays on the picture, so the meet screen does not scroll; the bubbles are not shown, as their words are the subtitle.
- The course draws it in its own CSS (`course.css`, `.t-meet`). There is no class for it in the bundle.

## Looks and motion (board "Chapter 4 (redesign)", approved 7 Dec 2026)
- **Push:** the plate pushes in flat from 100% to 103% over `sf-dur-drift`, from the first line.
- **Focus pull** at "This is Erica": the room and the colleagues cross-fade to their soft copies (1 s, from 0.15 s, `sf-ease-in-out`). Erica comes forward a little, to 107.5%, and settles at 105% by 1.4 s. At the colleague's line (C4-03) the room cross-fades back to sharp in 1 s.
- **Badge:** it swings in on its clip at "Fourteen years" (1 s), its years counting up to 14.
- **Tags and bubbles** pop in on their words (`sf-dur-word`, `sf-ease-pop`). On a change of speaker the old bubble fades where it was while the new one pops in.
- **Trust screen:** nothing blurs (not the same trick twice). At "But trust is never a control" the room and Erica **dim** over 0.9 s while the slip and the card stay bright: a gradient from `sf-scene-dim-start` at the left to `sf-scene-dim-end` at the right (ink at 40% and 58%: v2.29.0, the user's choice on 11 Dec 2026 after a frame-stepped GIF; at 26% and 44% the dim read as faint), deep ink in both registers.
- **When nothing moves:** under reduced motion, in the fast mode and on a later visit, each beat is shown as built: the room soft from "This is Erica", sharp again from C4-03, dimmed from the lesson.
- Every motion ends within 5 s of its cue, and the footer's Pause holds each one half way.
- Rules: the course's `spec/behaviour.md`, ME-01 to ME-12 and MO-21.
