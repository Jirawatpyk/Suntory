> Copied from the Style guide design system (version 1796989306-6177) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# LessonCard

The one sentence to remember at the end of a scene or chapter, on its own screen area.

## Variants
- Default (soft yellow, large bold text): a short lesson. "Trust is never a control." (Chapter 4, from C4-04).
- `sf-lesson--summary` (soft water, body text): the Narrator's closing summary (Chapter 7, C7-07), shown in full while it plays.

## Use
- Spoken text must match the VO line word for word; a lesson may be one sentence taken from a longer line, unchanged.
- Max one lesson card per screen. In a case study the lesson sits inside the CaseCard instead.
- On a scene: at the left, clear of the character's face, at most 31% of the scene wide (up to 44% for a two-sentence lesson on a scene with no character). That is a maximum: the card is as wide as its longest line of text plus its padding, never wider, so no empty band is left on the right when the text wraps. It appears when its words are spoken and stays to the end of the screen.
- Beside a character, the maximum is chosen so that the card ends before the face on the smallest picture too (a laptop window): its text then wraps to a second line rather than reach the face.
- **In a column of cards** (MeetScene's trust screen, Chapter 4, board approved 7 Dec 2026): the card takes the column's width (39% of the scene), under the ApprovalSlip, its text 24px. At the next line, when the WatchList comes under it, it becomes compact: its padding eases to `sf-space-3` `sf-space-5` while its words step to 19px (a font size is never eased), and it moves up as the slip above it fades. The room behind it dims when it arrives; the card stays bright. On a small picture (under 376px high: a window 768–1023px wide held wide, from 560px high, v2.23.1) its text is 19px and its padding `sf-space-3` `sf-space-4`; compact, 16px and `sf-space-2` `sf-space-4`.
- Phone: under the scene, after the subtitle, full width. The same on an upright tablet, where the card sits under the picture band: as wide as the picture (v2.5.10).
- Yellow counts towards the "one or two yellow things per screen" rule.

## Note (12 Nov)
The Chapter 7 summary no longer uses the LessonCard summary variant: it is a StatementCard with a RecapList. The variant stays for chapter summaries that have no list of situations.
