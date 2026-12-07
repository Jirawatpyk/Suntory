> Copied from the Style guide design system (version 1796645452-557d) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# HeroPanel

The large soft panel on course home: headline, intro, the cast, the main actions, and Erica's cut-out on the right.

## Use
- `sf-panel sf-panel--hero sf-hero`, with `sf-wave` first inside it, then `sf-hero__content` (eyebrow `sf-eyebrow sf-eyebrow--lg`, `sf-h1`, one `sf-body` paragraph ≤ 30 words), `sf-hero__cast` and `sf-hero__actions`.
- The line under the headline is the welcome (C0-01), word for word (v2.5.3; before, a DxT draft “Meet Erica…”). The screen shows the spoken words in full, so it has no subtitle bar. Under the line, `sf-hero__player`: the PlayerBar’s own Replay, Pause or Play and Mute (no Subtitles button) on a white pill. The welcome plays once, the first time course home opens after the start gate; after that it waits for Play. Not on course home when all is done.
- Erica: `<img class="sf-hero__character">` (approved home cut-out, 620px tall on the 1280 stage), `alt="Erica, Senior Accounts Officer"`. Keep text clear of her (content max 390px on the 1280 stage; at 440px the intro runs into her arm).
- Actions: first visit → "Start course" (primary). Returning → "Resume Chapter N" (primary, `sf-btn--lg`) and under it "Start over" (`sf-btn--text`, v2.5.2; before, a secondary button beside Resume, which a long Resume pushed onto Erica).
- The duration in the eyebrow is on-screen text only; keep it in step with the real course length.
- Mobile (v2.5): Erica from the chest up in a 190px band across the top of the hero (the same `sf-hero__character`, cropped), the words and actions under her; the panel sits above the chapter list.

## Layout notes (v1.3.1)
- The panel is as tall as the chapter list beside it; the actions sit at its bottom edge.
- Between 1000 and 1099px (two columns) Erica's cut-out is not shown: there is no room for her beside the headline. On a tablet (under 1000px, or under 1024px and over 800px high; v2.5.1) the hero runs full width above the chapters, as tall as its words, and Erica stands at its right from the waist up, 600px high and 24px from the edge, the words kept to 380px, so she never covers text or the two buttons. Before v2.5 she was hidden under 1150px.
- When the learner has started: "Resume Chapter N" (primary) and under it "Start over" (text button, asks first). After the assessment is passed, Start over is not offered.

## Course home after a fail (v2.22.0)
- After a failed Final Assessment, with no retake under way, the hero shows HomeResult in place of the welcome: no eyebrow, no cast, the headline still; under it the result card (a 72 px ScoreDial, "Not this time.", the score line, "You can retake the assessment."), then **Retake assessment** (primary), **Review answers** and **Start over** (text buttons), 8 px apart. Before, the hero offered "Resume Final Assessment" as if the attempt were still under way. See HomeResult.

## Course home, all done (v2.5)
- After the course is passed: a yellow badge "Course complete" (`sf-badge`, as wide as its words) in place of the eyebrow, the same headline, one line with the pass and the best score, and one action, **Review the course** (primary), which opens Chapter 1. No Start over.
