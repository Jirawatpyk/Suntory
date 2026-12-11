> Copied from the Style guide design system (version 1796984289-d61a) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ScreenLayout

The shell every screen uses: header, main area, footer, and the two split layouts from the style frames.

## Classes
- `sf-stage`: a grid of header / notice / main / footer, max 1280px wide, at least 720px tall (or the viewport). Header and footer are sticky, so they never scroll away. The notice row has no height while there is no notice (see Notice). Give each part a fixed `grid-row`, so a hidden part never shifts the others.
- `sf-main`: content area, 28/40px padding. `sf-main--scene`: 18/24px for story scenes.
- `sf-split sf-split--hero` (1.12fr / 1fr): course home. `sf-split sf-split--question` (0.82fr / 1.18fr): assessment questions and the Chapter 3 inbox.
- Story scenes: `sf-scene` with `sf-scene__bg` (background image), `sf-scene__character` (cut-out), `sf-scene__tint` (soft-light overlay masked by the cut-out), `sf-scene__layer` (bubbles, hotspots, clue card, placed in %), and the subtitle after the scene inside `sf-scene-area`. The scene keeps the 1232 × 554 ratio (`sf-scene-ratio`), and its size follows the height that is free: a scene never makes the page scroll. On the 1280 × 720 stage that is about 1192 × 536 (72px header, 76px footer and 36px of padding leave 536px), smaller when a notice is showing or the window is shorter; the scene is centred. The preview uses the approved office scene and Erica cut-out from Assets; positions are in % so everything scales with the scene.

## Mobile (≤ 767px)
Splits become one column, `sf-main` padding drops to 16px, the header grows to two rows, and type steps down (`sf-title` 21px, `sf-h1` 32px, `sf-display` 36px).

## Window tiers (v2.0)
Every screen is designed and tested at these tiers; a board for a new template shows them, not only 1280 and 390.
- **Phone**: under 768px wide. **Tablet**: 768–1023px. **Desktop**: from 1024px. **Short**: under 720px high. **Very short**: 430px high or less (a phone on its side, a small window at 200% zoom).
- Test sizes: 1280 × 720, 1280 × 620, 1366 × 640, 1024 × 700, 1024 × 768 · 768 × 1024, 820 × 1180, 1000 × 700 · 390 × 664, 360 × 640, 320 × 568 · 844 × 390, 640 × 360.
- Under 1024px wide, and in a desktop window up to 800px high, the stage fills the window's height: header at the top, footer at the bottom, and neither moves between screens or when a feedback arrives.
- Very short: the header and the footer scroll with the page instead of staying on the window.
- On a phone, a tablet held upright and a very short window, the cards of a scene (LessonCard, TraitTags, FactCallout) sit under the picture at the full width, and a SpeechBubble is left to the subtitle.
- What arrives after an action (a feedback, an opened request) is brought into view by the course (`SF.chrome.show`); nothing scrolls while a line is only playing.
- **A tablet held upright** (768–1023px wide, at least 900px high) uses its height (v2.3): a scene is a taller 4:3 cut of the same picture with its LessonCard, TraitTags and SpeechBubble on the picture (each at most 36% of the picture wide) and the subtitle under it; the question's scenario column is nearly as wide as its answers, with the state badge under the answer; the fraud triangle is drawn at 340px. Nothing is centred top to bottom: screens fill in steps and must not move. A smaller upright tablet keeps the cards under the wide picture. A scene about one person may use a taller cut of its own (v2.5.11, board "Chapter 4: meet Erica"): square on a tall upright tablet, and on a phone 3:2 (or 16:9 where the person is seen nearer), the person centred and larger, with no shadow under the feet. Its cards keep the rules above. Not designed: the vote, and the ground left empty under a scene and under the triangle.

## Larger, shorter and narrower windows
- **Larger than the stage** (wider than 1280px): the stage sits centred on `sf-bg-soft` with `sf-shadow-lg`, and rounded corners (`sf-radius-lg`) when the window is also taller than 760px. Nothing may be fixed to the window: notices, subtitles and dialogs belong to the stage.
- **Shorter than 720px** (a 768px-high laptop leaves about 640px): scenes shrink with the height. Page screens (inbox, question) tighten their rows and padding so the task and its buttons stay above the footer; they are tested without scrolling down to 1280 × 620. Below that, or with unusually long text, the page scrolls and the footer stays in place.
- **Narrow desktop** (768–1150px): two-column screens keep two columns. The inbox takes more of the width (0.92fr / 1.08fr) than `sf-split--question` gives it.
- These rules live in the course's `course.css` for now; they move into `components.css` in the next CSS release.

## Between screens (v2.5.4)
When a screen or course home opens, its own blocks fade in; the header and the footer stay still, and their words change at once.
- **Within a section**: `sf-main--enter`, 240 ms (`sf-dur-base`, `sf-ease-out`), the house entrance `sf-fade-in` (from 4px above, never from below: a start below its place could make a screen that just fits scroll).
- **Where a section begins** (a chapter, course home, the assessment, the takeaways, the closing screen, or Back into another chapter): `sf-main--enter-slow`, 400 ms (`sf-dur-slow`, `sf-ease-in-out`), opacity only (`sf-fade`).
- The course sets the class on `sf-main` and takes it off after the fade, so what arrives later on the screen (a feedback, the vote, the next email) keeps its own entrance. A template never sets it.
- Never on the subtitle, and only a fade on a block that holds the subtitle's place (`sf-enter--still`, set by the course): a move on any ancestor would carry a docked subtitle, which is fixed to the window.
- Nothing waits for it: focus moves to the new heading, the narration starts and the buttons work at once. Not on the start gate; the dark register's colours change at once. None under reduced motion, and none in the course's test mode.

## Screen heading and focus
On every screen change, focus moves to the screen's `<h1>` (`tabindex="-1"`), so screen readers start there. A heading is not a control, so it shows no focus ring; this is the one exception to "never remove the ring". On a scene the `<h1>` is visually hidden.

## A scene for screen-reader users
The moving scene (picture, bubbles, tags, subtitle) is `aria-hidden`. Before it, visually hidden: one sentence describing the picture, then every line as "Speaker: text", and any on-screen-only text (name tag, fact and its source, a TraitTag in the storyboard's words). Nothing in the hidden scene is focusable.

## Which screens have a footer
- **Screens in the sequence** (chapter intro, scene, inbox, question, every other story screen) have the footer: the learner moves with Back and Next, always in the same place.
- **Hub screens** (StartGate, course home and the result) have no footer. They are places the learner chooses from, so their buttons sit in the content, next to what they act on. An empty footer bar is never shown.
- A hub screen fills the stage instead: on course home the HeroPanel and the chapter list both run from the top of `sf-main` to 24–40px above the stage's bottom edge; the result card is centred in the stage.
- **Review answers** (v2.22.0, CaseReview) has the footer: it is a sequence of ten cases, so Back and Next question sit where they sit on the questions, with "Back to your result" as a text button on the left.
