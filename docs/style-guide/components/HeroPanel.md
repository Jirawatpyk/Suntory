> Copied from the Style guide design system (version 1796130959-a520) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# HeroPanel

The large soft panel on course home: headline, intro, the cast, the main actions, and Erica's cut-out on the right.

## Use
- `sf-panel sf-panel--hero sf-hero`, with `sf-wave` first inside it, then `sf-hero__content` (eyebrow `sf-eyebrow sf-eyebrow--lg`, `sf-h1`, one `sf-body` paragraph ≤ 30 words), `sf-hero__cast` and `sf-hero__actions`.
- Erica: `<img class="sf-hero__character">` (approved home cut-out, 620px tall on the 1280 stage), `alt="Erica, Senior Accounts Officer"`. Keep text clear of her (content max 390px on the 1280 stage; at 440px the intro runs into her arm).
- Actions: first visit → "Start course" (primary). Returning → "Resume Chapter N" (primary) + "Start over" (secondary, both `sf-btn--lg`).
- The duration in the eyebrow is on-screen text only; keep it in step with the real course length.
- Mobile: the character is hidden; the panel becomes a plain soft card above the chapter list.

## Layout notes (v1.3.1)
- The panel is as tall as the chapter list beside it; the actions sit at its bottom edge.
- Under 1150px wide, Erica's cut-out is not shown: there is no room for her beside the headline, and she must never cover text.
- When the learner has started: "Resume Chapter N" (primary) and "Start over" (secondary, asks first). After the assessment is passed, Start over is not offered.
