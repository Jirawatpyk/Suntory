> Copied from the Style guide design system (version 1796558967-0c15) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# LessonCard

The one sentence to remember at the end of a scene or chapter, on its own screen area.

## Variants
- Default (soft yellow, large bold text): a short lesson. "Trust is never a control." (Chapter 4, from C4-04).
- `sf-lesson--summary` (soft water, body text): the Narrator's closing summary (Chapter 7, C7-07), shown in full while it plays.

## Use
- Spoken text must match the VO line word for word; a lesson may be one sentence taken from a longer line, unchanged.
- Max one lesson card per screen. In a case study the lesson sits inside the CaseCard instead.
- On a scene: at the left, clear of the character's face, at most 31% of the scene wide (up to 44% for a two-sentence lesson on a scene with no character). That is a maximum: the card is as wide as its longest line of text plus its padding, never wider, so no empty band is left on the right when the text wraps. It appears when its words are spoken and stays to the end of the screen.
- Beside a character, the maximum is chosen so that the card ends before the face on the smallest picture too (a laptop window): its text then wraps to a second line rather than reach the face (Chapter 4: “Trust is never a control.” on one line at 1280 × 720, on two in a 1024 × 700 window). TraitTags may follow the card in the same column, 12px below it (v2.5.12).
- Phone: under the scene, after the subtitle, full width. The same on an upright tablet, where the card sits under the picture band: as wide as the picture (v2.5.10).
- Yellow counts towards the "one or two yellow things per screen" rule.

## Note (12 Nov)
The Chapter 7 summary no longer uses the LessonCard summary variant: it is a StatementCard with a RecapList. The variant stays for chapter summaries that have no list of situations.
