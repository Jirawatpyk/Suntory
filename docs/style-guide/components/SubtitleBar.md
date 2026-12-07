> Copied from the Style guide design system (version 1796633170-5d5e) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# SubtitleBar

Subtitles for every voiced line: on the bottom edge of a scene, or at the bottom of a screen that has no scene.

## Rules
- Speaker name first in bold yellow (`sf-fg-speaker`): "Narrator:", "Erica:", "Alex:".
- Text exactly as recorded (VO script), max two lines, max 820px wide. A longer line is shown as timed cues of at most 140 characters each (90 on a phone, so a cue is 2 lines there, 3 at most; v2.5.3): cut at a sentence end (never inside a number such as S$ 9,850.50 or after "Mr."); a single longer sentence is cut at a comma or dash, else between words. Each cue is shown for its share of the line, by word count.
- `sf-bg-subtitle` (ink at 92%) keeps white text at 9:1 over any scene.
- On by default; the Subtitles toggle hides them. The learner's choice persists across screens.
- Position: wrap the scene and the subtitle in `sf-scene-area` (subtitle after the scene). On desktop it sits 18px above the scene's bottom edge, centred, above characters and bubbles (`sf-z-subtitle`). On mobile it moves under the scene at 15px, so it never covers the picture or spills out of it. (A subtitle placed directly inside `sf-scene` still works on desktop but has no mobile fallback.)
- **A screen with no scene** (case study, concept, vote): the subtitle sits at the bottom of `sf-main`, centred, just above the footer, in the same place on every such screen. It never follows the content up and down.
- **A screen that gives it its own place** (the Chapter 3 inbox): at the bottom of the reading pane (mark the place with `data-subtitles`). Only the instruction is subtitled there; the feedback is covered by the rule below.
- **A screen that shows the spoken words in full** (the vote's FeedbackPanel, the inbox feedback, the chapter summary): no subtitle bar for that line, with Subtitles on or off and also when muted: the words are already where the learner is looking (class `sf-main--worded` on the main area). On the vote screen the instruction before the vote still has its subtitle, on the bottom edge of the frame.
- **Under the picture, not over it**, on a phone, on a tablet (768–1023px) and in a very short window: the scene is too small to carry it.
- **Docked** (`is-docked`, set by the course, never by a template): when the subtitle's own place is out of view because the page is longer than the window, it is fixed just above the footer for as long as its line plays: solid ground (`sf-bg-subtitle-solid`, nothing shows through over text), as wide as the screen allows, 15px left-aligned on a phone (14px under 340px). When the lines end it goes back to its own place. While it is docked the page keeps room under its content as tall as the bar (`has-docked`, `--sf-dock-room` on the main area, set by the course; v2.5.3), so nothing stays hidden under it. The room stays until the screen changes, or until there is no bar (Subtitles off, or a screen that shows the words), and it only grows: nothing moves when a line ends (v2.5.5, option A of the board "Chapter 1"). A template only gives the subtitle its place; it never positions it against the window itself.
- **On a phone** every subtitle is left-aligned, docked or not (v2.5.3): a cue of 2 or 3 lines reads more easily from a straight left edge.
- **Course home** shows the welcome’s words in full as the hero’s line, so it has no subtitle bar (see HeroPanel).
- **The Chapter 1 choice** (v2.5.5): while its question is a strip, its subtitle sits in the same place as on the concept and the vote, its bottom edge 44px above the main area's; a replay after the cards are open keeps the bar in the flow under the full question card.
- Not a live region: screen-reader users hear the voice-over itself.
