> Copied from the Style guide design system (version 1796477745-a062) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# TraitTags

Floating tags that describe a character while the Narrator introduces them (Erica in Chapter 4).

## Use
- `<ul class="sf-traits">`, one short tag per `<li>`, beside the character on the scene, never over the face.
- The tags are words from the Narrator's line (C4-01: "Fourteen years with the company. Reliable. Helpful."), shown as they are spoken; don't add traits that aren't in the line.
- Max four tags, each a few words. They appear one by one, each when its words are spoken (its share of the line by word count; pausing holds them); under reduced motion they appear without movement. On a scene they stack in a column at the left, at most 31% of the scene wide.
- A line may have a second group, stacked under the first; that group may start with a small heading (words from the line, shown when they are spoken: "If you review or approve a request", Chapter 3). The heading is not a tag: no pill, 13px 700 uppercase in `sf-fg-default`, across the whole row (v2.5.10).
- A tag may be the storyboard's words for what the line says, when the storyboard names a trait the Narrator says otherwise (Chapter 4: "Never takes leave" for "She hasn’t taken a proper holiday in years"). It looks like the other tags, not like a warning, and arrives when those words are spoken. Screen readers hear it after the line ("On screen: Never takes leave."), as no line speaks it (v2.5.11).
- On a tablet held upright a group may have its own place on the picture, as a SpeechBubble may, still at most 36% wide and clear of the face (v2.5.11).
- Beside a character a group may be given a smaller maximum width, so that on a smaller picture (a laptop window) it ends before the face too: a long tag then wraps to two lines rather than reach her (Chapter 4: the tags end at 43% of the picture, Erica’s face begins at 46%) (v2.5.12).
- A group may sit under the LessonCard kept from an earlier line, in one column with it, `sf-space-3` (12px) below it at every size, so the card and its points never meet (Chapter 4, C4-05: “Which checks are needed”, “Whether anything deserves clarification”). On a phone they follow the card under the scene, as before (v2.5.12).
- Phone: the scene is too small to carry them, so they sit in a row under the scene, after the subtitle.
