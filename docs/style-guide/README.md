> Copied from the Style guide design system (version 1796277997-8272) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

The look and rules for the Suntory Fraud Prevention eLearning course: a calm, water-blue interface around a story about Erica, built as one SCORM package for MySU. Build every screen from these tokens and components; don't invent new colours, sizes or patterns.

**What this guide covers.** How the course looks: colours, type, sizes, layout, and the look of every state of every control. What the course does (locks, focus, saving, narration, what is read out) is in the course repository, `spec/behaviour.md`; what it says to the LMS is in `spec/technical.md`. A rule lives in one place only; if a page here disagrees with the spec about behaviour, the spec is right.

## Content fundamentals

**Voice.** Calm, respectful, plain. The course speaks to honest employees: it never accuses, mocks or frightens. Wrong answers are part of learning ("Not quite."), never "Wrong!".

- Write in **British English**: behaviour, organisation, recognise, authorised, judgement.
- Address the learner as **you**. The company is "the company" or "we" only in Narrator lines from the storyboard.
- **Sentence case** everywhere: titles, buttons, badges. Uppercase only through the `sf-eyebrow` style. One exception: chapter titles keep the storyboard's title case ("Fraud Isn't Always Obvious").
- Buttons are verbs, no full stop: Start course · Resume Chapter 5 · Next · Back · Check answer · Next question · Continue · Retake assessment · Finish.
- Money: `S$ 12,000` with a non-breaking space; US$ only when quoting ACFE. Times `10:42`. Percentages `80%`.
- Use the exact principle names from the storyboard ("Follow controls and approval requirements") on clue cards, feedback and case cards.
- Facts quote ACFE *Occupational Fraud 2026* or Cressey (1953) and are never worded more strongly than the source. On screen they go in a FactCallout, always with its source line.
- Characters are invented (Erica, Alex, Jamie, Ryan; supplier "Kestrel Supplies"). Never use a real Suntory employee, supplier or customer name.
- Every on-screen word that is also spoken must match the VO script exactly. Quiz text, clue labels, vote statements, inbox emails and loss figures are on-screen only.

## Visual foundations

### Colour
Use semantic tokens in components; primitives (`sf-ink-*`, `sf-water-*`, `sf-sun-*`…) are only for `tokens.json`.

- Screens sit on `sf-bg-canvas` (mist). Cards, options and lists use `sf-bg-surface`; hero and scenario panels use `sf-bg-soft`; header and footer use `sf-bg-chrome`.
- Text is `sf-fg-default`; secondary text `sf-fg-muted`; eyebrows and links `sf-fg-accent`.
- The strong colour is **ink** (`sf-bg-inverse`): primary buttons, the feedback panel, the active toggle. Water blue `sf-water-400` is the brand's decoration (waves, timeline line) and is never text on a light ground.
- **Sun yellow** (`sf-bg-highlight`) is the signal: "In progress", found clues, speaker names, the focus halo. Always ink text on it (`sf-fg-on-highlight`). Use it sparingly; one or two yellow things per screen.
- Correct = `sf-correct-fg` / `sf-correct-bg` (green). Incorrect = `sf-incorrect-fg` / `sf-incorrect-bg` (**amber, not red**). Each state also has an icon and a word, so colour is never the only signal.
- `sf-story-urgent` (red) exists only for props inside a scene (an "URGENT" email subject). Never use red for UI state.
- `sf-border-subtle` is decorative. Anything whose outline carries meaning (radio rings, unfound clue dots, locked chapter numbers) uses `sf-border-control` (3:1+).

Every text pair in the token notes passes WCAG 2.1 AA (4.5:1) in both themes. Don't add a new pair without checking it.

### Typography
One family: **Plus Jakarta Sans** (400–800), friendly and round like the brand's water theme. `--font-sans` falls back to the system UI font.

- Use the type styles as classes: `sf-display` (dark register headline only), `sf-h1` (course home), `sf-title` (question titles), `sf-h2`, `sf-h3`, `sf-lead` (scenario text and subtitles), `sf-body`, `sf-text-option`, `sf-small`, `sf-caption`, `sf-eyebrow`, `sf-text-badge`. (`sf-option` and `sf-badge` are components, not type styles.)
- On mobile the large steps shrink: `sf-display` 36px, `sf-h1` 32px, `sf-title` 21px, `sf-h2` 20px, `sf-lead` 15px.
- The course-home hero eyebrow is 13px (`sf-eyebrow sf-eyebrow--lg`); every other eyebrow is 12px.
- Running text is never below 14px, on desktop or mobile. Metadata (times, durations, principle lines, sender names) may use `sf-caption` at 13px. 12px is allowed only for bold labels (`sf-eyebrow`, `sf-badge`).
- Headings get `text-wrap: balance`; running text stays within `sf-text-max` (640px).
- The font files are in this system (`fonts/PlusJakartaSans-400…800.woff2`, Latin subset) and `tokens.css` declares them with `@font-face`. Ship them in the SCORM package next to `tokens.css` with the SIL Open Font License text; the LMS never calls Google Fonts.

### Layout
- Design stage is **1280 × 720** (16:9): header `sf-header-h` (72px), content, footer `sf-footer-h` (76px). Build every screen in the `ScreenLayout` shell (`sf-stage`, `sf-main`, `sf-split--hero`, `sf-split--question`, `sf-scene`).
- Gutters: course home and assessment 40px (`sf-header--page`, `sf-footer--page`); story screens 28px in the bars and 18/24px around the scene (`sf-main--scene`).
- Windows that are larger, shorter or narrower than the stage, where a notice sits, and where the subtitle sits on a screen with no scene: see ScreenLayout, Notice and SubtitleBar. In short: the stage is centred on a larger window and nothing is fixed to the window; a scene shrinks to the height that is free and never scrolls; a notice has its own row under the header; without a scene the subtitle sits at the bottom of the screen.
- The layout is responsive, not a scaled picture: text must still reflow at 200% browser zoom. Don't scale the whole stage with `transform`.
- **Mobile** (≤ 767px, reference 390 × 844): one column, header grows to two rows, footer stays with icon-only secondary buttons (`sf-btn--collapse`) and a full-width primary where the frame shows one (`sf-btn--block`), two-button action rows (dialog, result, course-home hero) stack full width, all the same width (primary on top, except a dialog, which keeps its safe action first), options 52px, panels `sf-space-4` padding. Story scenes keep their aspect ratio at full width; the subtitle and the clue card sit below the scene, and speech bubbles are left out (the subtitle carries the line). MySU's own limits are still to be confirmed; re-check when the test account arrives.
- Use flex/grid `gap` with the `sf-space-*` steps; no margins between siblings.
- Breakpoint: `sf-bp-mobile` (767px). Media queries can't read custom properties, so write `@media (max-width: 767px)`.

### Shape and elevation
- Everything is rounded: buttons, badges and progress are pills (`sf-radius-pill`); options `sf-radius-option`; cards `sf-radius-lg`; panels and scenes `sf-radius-xl`; the course-home hero `sf-radius-2xl`.
- Shadows are soft and water-tinted. Only things that float over a scene get one: speech bubbles `sf-shadow-md`, clue card and dialog `sf-shadow-lg`, hotspots `sf-shadow-marker`. Cards on the canvas use a hairline, not a shadow.

### Imagery and characters
- **Source.** Characters and backgrounds come from Grok, always with the approved master image and Lock block v2 (Erica Character Bible). One tool per scene set; log every image in the bible's asset tracker.
- **Approved files** are in the **Characters** asset group (Erica home, phone, reveal; the open-plan office). Use those before making new ones.
- **Cut-outs.** Remove the background with rembg (`isnet-general-use` model); check hair and glasses edges by eye. Deliver as WebP with alpha (PNG as the master).
- **Backgrounds.** Grok delivers 1792 × 1008: upscale 2× to 3584 × 2016, then export WebP (quality ~82) at 2464 × 1108 for the 1232 × 554 scene frame (2× for sharp screens). Keep scene files under 400 KB each.
- **Scale.** Use the `sf-character-*` tokens on the 1280 stage: home hero `sf-character-home` (620px), standing in an office scene `sf-character-scene` (500px, camera at partition height, so eyes sit above the desk partitions), dark reveal `sf-character-reveal` (640px). Scenes scale as a whole, so keep these ratios.
- **Placing.** `sf-scene__character` (with `sf-shadow-character` as a drop shadow), `sf-scene__contact` under the feet, and `sf-scene__tint`: the same box as the character, masked by the cut-out, with the `sf-tint-*` gradient in soft-light. In the reveal add `sf-scene__character--reveal` (dimmed, faded below the chest).
- **Props with writing** (screens, invoices, emails) are left blank in the image; the text is HTML on top so it stays sharp and editable. On an angled screen, fit the HTML box with a `matrix3d` transform from the screen's four corners.
- Every meaningful image has `alt` text; decorative backgrounds have `alt=""`.

### Dark register
For key story moments only: the Chapter 8 reveal and the Final Takeaways. Set `data-theme="dark"` on that screen's root inside `sf-root`; the semantic tokens switch and the root repaints its own text and ground, so components need no changes. Never use the dark register for ordinary screens or as a "dark mode".

### Motion
- Animate `opacity` and `transform` only (one exception: the FraudTriangle draws its sides with `stroke-dashoffset`, at an even pace with `sf-ease-in-out`), with `sf-ease-out` and the `sf-dur-*` steps: hover/colour `sf-dur-fast`, option and feedback `sf-dur-base`, screen change `sf-dur-slow`, character entrance `sf-dur-story`.
- Movement switches on only under `@media (prefers-reduced-motion: no-preference)`; colour changes stay.
- The hotspot pulse runs three cycles (`sf-dur-pulse`) and stops. Nothing loops for more than 5 seconds without a pause control. Nothing flashes.

### Sound
Levels are DxT's production spec; measure with a LUFS meter after mixing.

| Layer | Level | Notes |
|---|---|---|
| Voice-over | −16 LUFS integrated, true peak ≤ −1 dBTP | All three talents within ±1 LU of each other. Masters WAV 48 kHz / 24-bit mono (VO script); in the package MP3 44.1 kHz, 128 kbps mono, one file per line ID. |
| Music (Gemini) | −28 LUFS with no speech; ducks to about −34 under voice-over | Duck in 300 ms, release 600 ms. Fade in 1 s at a chapter start, out 1.5 s at the end. Loops seamless or not at all. |
| Ambient (Gemini) | about −36 LUFS | Office room tone only where a scene needs it. |
| UI sounds (Web Audio, made in code) | peak −18 dBFS | Select: soft tick 40–60 ms. Correct: two rising notes, 200–250 ms. Incorrect: one soft low note, 180–220 ms, never a buzzer. Clue found: soft chime, ~300 ms. No hover sounds. |

- Nothing plays before **Start course** (StartGate). Pause stops voice-over and music; Mute silences everything and turns subtitles on, and they stay on until the sound is back. There is no volume slider: the device volume does that.
- No sound carries meaning on its own: every sound has a visual state with it.

### States and accessibility
- Focus: one style everywhere — 3px solid `sf-focus-outline` at `sf-focus-offset`, plus a 7px `sf-focus-halo` so it shows on images. Never remove it.
- Every clickable thing is at least `sf-target-min` (44 × 44px).
- A control that isn't available yet (Next) uses `aria-disabled="true"` with `aria-describedby` pointing at the reason, so keyboard and screen-reader users still reach it. It keeps readable text (`sf-fg-disabled`, 5.5:1). The `disabled` attribute is only for controls that are finished for good.
- Never lose focus: when a control changes or disappears after an action, move focus to its result.
- Subtitles are on by default for every voiced line; the toggle remembers the learner's choice.
- Use native elements: `<button>`, `<a>`, `<dialog>` with `showModal()`, `role="radiogroup"` for answers, `role="status"` for counters. Feedback and other text that appears after an action is read out through the course's one fixed live region (see FeedbackPanel), not through a status region that is added or moved.
- On a screen change, focus goes to the screen's `<h1>`, which shows no ring (see ScreenLayout).
- Every screen has one `<header>` (banner), one `<main>`, one `<footer>`, and exactly one `<h1>`: the screen's title, whatever class styles it (`sf-h1`, `sf-title`). Headings inside components are `<h2>`/`<h3>` below it. (The component previews here skip this: each shows a fragment.)
- State that is shown by colour, border or icon alone also gets hidden words (`sf-visually-hidden`), such as ", your answer, not quite". Decorative CSS arrows and separators use alt text `content: "→" / ""` so screen readers skip them.
- Target: WCAG 2.1 AA, keyboard-only and screen-reader usable.

### System messages
Use the Notice component and its standard wording for loading, saving, sound and browser problems: plain British English, what happened and what to do, no blame and no error codes.

## Iconography
- Icons come from **Lucide** (`lucide-static` 0.460.0, ISC licence), inline SVG on a 24px grid: stroke `currentColor`, width 2.2 (check and x 2.6, search 2.4), round caps and joins. Sizes: `sf-icon` 20px in icon buttons, `sf-icon--btn` 18px inside text buttons, `sf-icon--sm` 16px in small marks. Icons inherit text colour; they never carry meaning alone.
- The 23 icons are files in the **Icons** asset group under their Lucide names (arrow-right, arrow-left, menu, circle-help, rotate-ccw, pause, play, volume-2, volume-x, captions, check, x, lock, search, lightbulb, info, triangle-alert, clock, user, users, phone, chevron-right, log-out); the group's notes say which role each plays. Copy their SVG code inline. New icons come from the same Lucide version at stroke 2.2; don't mix in another set.
- Ship `LICENSE-lucide.txt` (the ISC notice, in the Icons notes) in the SCORM package.
- No emoji, no icon font.

## Logo
Suntory's official logo has not been supplied. Keep the dashed `sf-logo-slot` (128 × 36px) in the course-home header until Suntory sends the file; never draw or approximate the mark. The **Logos** asset group is reserved for it.

## Building the course
- Ship `tokens.css` (generated from this system) and `components.css` (this system's `components/bundle.css`) in the SCORM package; load tokens first.
- Some tokens are for the course screens rather than the components: `sf-bp-mobile`, `sf-character-*`, `sf-scene-w/h`, `sf-dur-instant`, `sf-dur-slow` (screen change), `sf-ease-in-out`, `sf-space-14` (dark-register gutter) and `sf-story-urgent` (scene props). They are unused in `components.css` on purpose.
- Wrap the course in `class="sf-root"`. Components are plain HTML + these classes; each component's guidelines show the markup and states.
- Content (screens, VO line IDs, quiz items) comes from the course data file, never hard-coded in templates.
- Things on a screen that belong to a voice-over line (bubble, name tag, trait tags, lesson, fact) appear with that line, and words taken from the line appear when they are spoken. One clock drives the sound, the subtitle cues and these; Pause holds all of them.
- Version 1.3 (11 Nov 2026) added the rules found while building the course shell and templates T01–T05: window sizes, notice and subtitle places, scene sizing, the inbox taken one request at a time, Check answer and Next as one button, the three states of Pause/Play, and how feedback reaches screen readers. No CSS changed; the matching CSS is in the course's `course.css` until the next CSS release.
- Version 1.3.1 (11 Nov 2026) added the rules from the result screens (T06) and the first UX/UI review: which screens have a footer, the chapter intro with a picture, the footer status beside the buttons, one instruction per screen, the lesson card as wide as its text, dialogs inside the stage, and the phone header on story screens. No CSS changed.
- Version 1.3.2 (11 Nov 2026): every control now defines six states (rest, hover, focus, pressed, unavailable, waiting) on every background it sits on; see Button, "States every control defines". Also: tooltips on icon-only buttons, the vote (T11), Replay replays narration only. No CSS changed.
- Version 1.4 (12 Nov 2026): this guide now says only how things **look**. What the course **does** moved to the course repository: `spec/behaviour.md` (numbered rules and a state table per template, each rule tied to an automated test) and `spec/technical.md` (what is said to the LMS). Where a component page here still describes behaviour, the spec is right. New looks: Leave course in the header (course home, questions, result, review), Subtitles locked on while muted, the "not connected" notice, the marked-result state. CSS (12 Nov, second release the same day): `bundle.css` now holds every shell and state look that was found while building the course (unavailable icon buttons, dialogs that fit the stage, the footer status, hovers on every background, tooltips, the vote waiting and expected looks, Subtitles locked on while muted, the dark register); the course's `course.css` keeps only course layout. New tokens `sf-bg-hover` and `sf-bg-hover-on-soft` are the fill under the pointer (in the dark register `sf-bg-soft` was too faint to see as a hover), and the dark `sf-btn-primary-hover` is now water-300 (white on the light dark-register button could hardly be seen). The dark register is set on the whole course, so header, footer and dialogs turn dark with the screen.
- Version 2.4 (1 Dec 2026, from the course shell boards approved by Tao): Help and Chapters are panels 760px wide that close with ✕ beside the title (`sf-dialog--wide`, `sf-dialog__head`); no dialog scrolls at 1280 × 720, and on a phone only a dialog's body scrolls. Help shows its controls three to a row with Background music beside Using a keyboard (`sf-help__extras`, `sf-help__music`, moved here from the course CSS). The chapter list sits two to a row, read left to right (`sf-chapters--grid`), with the Final Assessment and a new Final Takeaways row side by side under it (`sf-chapters--after`); the Final Assessment in progress shows an arrow and "In progress", the check only once passed. Chapters keeps Leave course and Course home in one row on a phone (`sf-dialog__actions--pair`). Leave course and Start over are unchanged.
- Version 2.4.1 (1 Dec 2026): four rules the course had added to its copy during the Chapter 3 reviews (25 Nov) come back here, so the course and the guide hold the same CSS: the question steps 26px wide on an upright tablet (768–899px), the research figure in a feedback panel (`sf-feedback__fact`), the principles of a guide feedback always under their label, and the state badge of a long current chapter under its title on a phone.
- Version 2.5 (2 Dec 2026, from the course home boards approved by Tao): Erica shows on course home at every size, the same cut-out cropped: from the waist up at the right of the hero on a tablet (768–1023px, the hero at full width, the words kept to 380px; from 1024 to 1149px she stays hidden, as there is no room beside the words), from the chest up in a band across the top of the hero on a phone. Before, she was hidden under 1150px.
- Version 2.5.1 (2 Dec 2026, from building the course shell and course home): the rules the course had tried out in its own CSS come here. Dialogs: the head (title and ✕) stays put while the body scrolls; a body keeps 10px at its sides for the whole focus ring; a body that scrolls has a thin bar in the system colours (`sf-scroll`); Help leaves out Using a keyboard on a phone (`sf-help__kb`). The Chapters menu: the marks line up with the title and the text, a row's fill reaching 12px past them, and the two columns are 40px apart; the Final Assessment and the Final Takeaways sit one under the other at full width (before, side by side), and a row's note goes under its label only when the two do not fit. Course home: the tablet layout applies under 1000px, or under 1024px and over 800px high (a 1000 × 700 window keeps the two columns); Erica there is 600px high and 24px from the edge, so the hero's two buttons stay clear of her; "Course complete" is as wide as its words.
- Version 2.5.2 (2 Dec 2026, from the board "Course home, in progress" approved by Tao): a text button (`sf-btn--text`) for a rare action that undoes progress. On course home Start over becomes one, under Resume instead of beside it, so a long "Resume Final Assessment" no longer pushes it onto Erica.
- Version 2.5.3 (2 Dec 2026, from the boards “Course home, first visit” and “Subtitles” approved by Tao): course home’s line is the welcome (C0-01), with a small player in the hero (`sf-hero__player`) and no subtitle bar there. Subtitles on a phone: cues of at most 90 characters (2 lines, 3 at most), every one left-aligned, and while one is docked the page keeps room under its content as tall as the bar (`has-docked`).
- Version 2.5.4 (2 Dec 2026, from the board “Page transition” approved by Tao): between screens the new screen’s own blocks fade in, quick within a section (240 ms, `sf-fade-in`) and slow where a section begins (400 ms, opacity only, the new `sf-fade`); the header and footer stay still and nothing waits for it (ScreenLayout, `sf-main--enter`, `sf-main--enter-slow`, `sf-enter--still`). Dates of 2.5.2 and 2.5.3 corrected to 2 Dec.
- Version 2.5.5 (2 Dec 2026, from the board “Chapter 1” approved by Tao): CharacterChoice as built (the person introduced outlined, the choice a quiet “Your choice” tag, the reveal with “Her story is next”, the four back at full strength for the bridge); StatementCard gains a strip (`sf-statement--strip`, `sf-statement__lead`) for a question that waits to be asked; SubtitleBar: the Chapter 1 choice uses the slot of the concept and the vote, and the room kept under a docked subtitle stays until the screen changes.
- Version 2.5.6 (2 Dec 2026, from the accessibility review of the Chapter 1 build): CharacterChoice, faded: only the picture fades, so names and roles keep 4.5:1; a waiting card points at the footer status for its reason; tags sit on the foot of the picture.
- Version 2.5.7 (2 Dec 2026, from the board “Chapter 2” approved by Tao): FraudTriangle: while a side is gone the word stays in grey (`is-weak`) and the side's number keeps its colour; the payoff dots the answer's side in the correct colour (`is-paid`); on a phone from 390 px the drawing is 160 × 109, and the numbers on the sides are 12 px from 340 px. ChapterIntro: a group the chapter is about may be in the picture, made in one image. Notes corrected: PictureOptions names the question of VO script v1.2; CharacterChoice’s reveal badge reads “Her story follows”.
- Version 2.5.8 (2 Dec 2026, from the board “Chapter intro on a phone” approved by Tao): ChapterIntro on a phone is one card, as on a desktop: the picture on top, the number and “Chapter N of 8” on its bottom-left corner over a soft corner fade, the title 26px under 390px; no chapter opening scrolls from 360 × 640. Notes only, no CSS in the bundle (the layout is in the course’s CSS). FraudTriangle: the course’s larger drawing on an upright tablet, and the why-not line and the bridge around it, noted.
- Version 2.5.9 (2 Dec 2026, from the board “Welcome back on a phone” approved by Tao): on a return visit the StartGate says where the place is (“We’ve kept your place in Chapter 2.”) and Resume names it (“Resume Chapter 2”); the “Welcome back” Notice is gone, so a resumed screen no longer opens with a notice row (on a phone it pushed the chapter opening into a scroll). A long Resume wraps inside the gate’s card on a narrow phone. Notes only, no CSS in the bundle.
- Version 2.5.10 (3 Dec 2026, from the board “Chapter 3: a morning at your desk” approved by Tao): MailList gains the requests panel on a scene (`t-mail`): the three requests arrive on the wall of the opening scene under “Three requests are waiting”, and the key screen shows the learner’s three results in it. MailPane: once a request is decided, the words of the email that decide it stay over the feedback, the deciding phrase marked (`t-quote`, `mark`); on a phone the open row is not shown (the pane takes its place) and Approve and Pause and check sit side by side. StepPrompt: where the feedback is narrow each step is one line, its word then its words, with no arrows; a Pause step may have words of its own (request C). TraitTags: a later group may have a small heading. LessonCard: on an upright tablet the card under the picture is as wide as the picture. Notes only, no CSS in the bundle (the looks are in the course’s CSS, `t-` classes); no new icon.
- Version 2.5.11 (3 Dec 2026, from the board “Chapter 4: meet Erica” approved by Tao): TraitTags: a tag may be the storyboard’s words for what the line says (“Never takes leave”), arriving when those words are spoken and read after the line by screen readers; on a tablet held upright a group may have its own place. ScreenLayout: a scene about one person may use a taller cut of its own on a phone (3:2, or 16:9 nearer) and a tall upright tablet (square), the person centred and larger. StartGate: on a return visit the duration fact gives the minutes left, and a place on the closing screen reads “Resume course”. Notes only, no CSS in the bundle; no new icon.
- Version 2.5.12 (3 Dec 2026, from the UI review of the board “Chapter 4: meet Erica”): TraitTags and LessonCard on a smaller picture (a laptop window, under the reference size): beside a character a group of tags or a lesson card is given a maximum width, so it wraps before it reaches the face; and a group of tags may sit in one column under the lesson card kept from an earlier line, 12px below it at every size, so the two never meet. No CSS change: the course places them (its spec, SC-07).
- Version 2.5.13 (3 Dec 2026, from testing Replay after Mute on a phone): IconButton: on a phone the tip of the locked Subtitles toggle (“Subtitles stay on while sound is muted”) is centred over the toggle and may wrap, never wider than the screen less its gutters; anchored to the toggle’s left edge it ran past the screen, cut off when shown and, while hidden, making the page wider than the screen. PlayerBar: between 340 and 359px wide the gutters, the gaps and Next’s padding narrow, so the five buttons (44px) and Next with its word stay in one row; before, Next dropped to a third row there. CSS in the bundle; no new token or icon.
- Version 2.5.14 (3 Dec 2026, from the accessibility review of PR #33): IconButton tips can be dismissed (WCAG 1.4.13): Escape hides a shown tip without moving focus (`is-tip-off`), and the locked Subtitles tip shown after a tap ends at the next tap anywhere, so on a phone it no longer covers the footer status for 3 seconds; tip text is 14px (was 13px, under the 14px floor for running text); the locked Subtitles toggle carries its reason as its description (`aria-describedby`), so it is heard on focus. CSS in the bundle; no new token or icon.
- End of the course: assessment passed → **Continue** → Final Takeaways → closing screen ("Thank you for completing this course.") → **Finish**, which ends the attempt and exits. The score, the pass and the completion are sent to the LMS as soon as "You passed." appears, so a learner who closes the window before the closing screen is still complete.

---

## Consuming this system (generated — do not edit)

Every path named below is under `project/` in this design system: read `project/api/tokens.md`, not `api/tokens.md`.

`components/bundle.js` defines `window.SuntoryFraud` (50 components); `components/bundle.css` is its stylesheet; `tokens.css` is every token as a CSS variable plus `@font-face` for the fonts. `components/bundle.css` reads its variables from `tokens.css`. Build any UI by mounting these components; never hand-build a control or draw an icon the system provides.

- **Standalone page:** inline `tokens.css` and `components/bundle.css` in a `<style>`, then `components/bundle.js` as a classic script (a file containing `</style`, `</script` or `<!--` breaks an inline element: write the sequence `<\/style`, `<\/script` or `\x3C!--` in your copy, or load that file by URL).
- **Design canvas:** bring `tokens.css`, `components/bundle.css` and `components/bundle.js` onto the canvas in full, as the canvas type’s design-system components reference says (a server-side copy first where it offers one); in each artboard that uses this system, right after the `support.js` line, load `tokens.css` first, then the stylesheet, then the script; mount with `<x-import component-from-global-scope="SuntoryFraud.<Comp>" …>`.
- **Slides deck, or any surface that cannot run the bundle:** tokens and fonts — the values are on `api/tokens.md`; the deck takes `tokens.json` by file path for its colour pickers, and fonts as “Fonts” below says.

Fonts: `tokens.css` loads each font from its file, by path.

- **Design canvas:** copy `fonts/PlusJakartaSans-400.woff2`, `fonts/PlusJakartaSans-500.woff2`, `fonts/PlusJakartaSans-600.woff2`, `fonts/PlusJakartaSans-700.woff2` and `fonts/PlusJakartaSans-800.woff2` to the same paths under the canvas’s `project/ds/<folder>/` (`<folder>` is the folder you install this system under; `fonts/PlusJakartaSans-400.woff2` lands on `project/ds/<folder>/fonts/PlusJakartaSans-400.woff2`), in the same call that installs this system; the copy of `tokens.css` that each artboard links loads them from there. If the install’s reply leaves a font out, bring that font in as for any other page.
- **Slides deck:** for each family you use in the deck (`faces` holds at most the number of typefaces Slides’ `deck-files.md` gives), install its file with the system and name the path it lands on as that family’s `src` in `project/deck.json` `faces`, under the key in the Slides column. A deck takes a font as a file only under the rule in Slides’ `fonts.md` (no space or leading underscore in its path, for two): any other font, or one kept by id, is uploaded as `fonts.md` says.
- **Any other page:** one file per family is enough (below: the upright face nearest regular weight; bold and italic synthesize). Fetch it as the fetch column says (Artifact tool `read`, that id or path as `path`), upload it as an asset (`publish`, `file_path`, `asset:true`) and declare it with an `@font-face { font-family: "<family>"; src: url(<uploaded>) }` rule.

| family | file | fetch | CSS | Slides `faces` key |
| --- | --- | --- | --- | --- |
| Plus Jakarta Sans | `fonts/PlusJakartaSans-400.woff2` (weight 400) | `read` the file with `project/` in front | `var(--font-sans)` | `plus-jakarta-sans` |

**Read, per thing:** a component’s props, parts and examples: `api/components/<Comp>.md`; token values: `api/tokens.md`; stored assets and their paths: `api/assets/<Group>.md`. After this README, fetch the cards and fonts you need in ONE message as parallel calls — none depends on another.

**Two rules.** Before you use a thing — a component, a token group, an icon, an asset — read its card from the index below; a value you did not read from a card is a guess. `tokens.json`, `manifest.json` and `design-system.json` are sources for tools: hand them over. `components/<Comp>/README.md` and `assets/<Group>/README.md` are the long-form second read a card links to; `SKILL.md` and `artifact-type/` beside them are authoring guidance, not needed to consume the system.

## Index (generated — do not edit)

**Tokens**

- `api/tokens.md` — Every token: text, fill, border, palette, type, spacing, radius, shadow, size, layout, duration, easing, opacity, z-index. (25.5k)

**Icons and assets**

- `api/assets/Icons.md` — 29 files, by asset id. (5.6k)
- `api/assets/Characters.md` — 4 files, by asset id. (2.0k)

**Components** (`api/components/<Comp>.md`, 50)

- **Questions**: `AnswerOption` — A single-choice answer row (radio) · `CharacterChoice` — Four character cards for the Chapter 1 question "Who do you think it is?" · `ChoicePair` — A two-way question with big pill buttons: "Would you investigate?" (Chapter 5) and "Could this have been prevented?" (Chapter 8) · `FeedbackPanel` — The explanation shown after an answer is checked: verdict, why, and the principle it tests · `FraudTriangle` — Chapter 2: the fraud triangle (Cressey, 1953) as a drawing that builds with the Narrator · `InboxItem` — 12 Nov: the Chapter 3 inbox (T04) no longer uses this card · `ResultCard` — The assessment result: verdict, score, pass mark, next actions · `ReviewAnswers` — The screen behind "Review answers" on the ResultCard: all 10 questions, the learner's answer, the expected answer and the feedback · `ScenarioPanel` — The left-hand panel of a question screen: business-area tags, the scenario in sf-lead, and an optional chat message · `StepPrompt` — The "Pause → Check → Ask" prompt: the expected behaviour, shown in the feedback for each Chapter 3 request · `VoteToggle` — Two large pill buttons for the Chapter 7 "Acceptable?" vote · `IdeaRow` — A short idea as a row: a picture, a number, a name, a lead line that says what it is, and a few key words · `MailList` — The narrow list of requests in the Chapter 3 inbox (T04), beside the MailPane · `MailPane` — The reading pane of the Chapter 3 inbox (T04): one white sheet that shows the open request, and after a decision its result and the feedback · `Mark` — The tick or the cross in a small solid disc: the one sign for "correct" and "not correct" that a template adds beside an answer or a name · `PictureOptions` — A one-press question answered by choosing one of a few pictures · `RecapList` — The situations of a chapter with their answers, one row each · `StatementCard` — A white card that carries one statement: an icon, a label, optional progress steps, then the words
- **Actions**: `Badge` — Small pills that label status or context · `Button` — Pill buttons in three sizes: one primary per screen for the step forward, secondary for Back and alternatives, quiet for low-stakes actions, hint for optional… · `IconButton` — 44px round buttons for player controls, plus the labelled toggle for subtitles
- **Story**: `CaseCard` — A Chapter 6 case study card: who tells it, what happened, one figure, the lesson · `ChapterIntro` — The title card that opens every chapter: big number, "Chapter N of 8", title, one sentence about the chapter, duration, and a picture of where the chapter take… · `CharacterTag` — Name and area of work beside a character when they are introduced (Chapter 1) and when they lead a case (Chapter 6) · `ClueCard` — The card that opens when a clue is found: badge, clue label, one-line explanation, principle bypassed · `ClueCounter` — Header status for the clue hunt: label, one dot per clue, and the count as text · `ClueDebrief` — The end of the Chapter 5 clue hunt: every warning sign again, each with the Chapter 3 principle it bypassed, plus "other things you might notice" · `ConceptCards` — Not used in the course since T08 (13 Nov 2026): Chapter 2 uses IdeaRow, which adds a picture to each idea · `DutySplit` — Chapter 8 ending: how the controls changed · `FactCallout` — A research figure on screen, always with its source · `Hotspot` — A clue marker on a scene image in the Chapter 5 clue hunt · `LessonCard` — The one sentence to remember at the end of a scene or chapter, on its own screen area · `SpeakUpChannels` — The Chapter 8 reporting channels: one card per channel, appearing one by one with the Narrator · `SpeechBubble` — A short line of dialogue placed beside a character in a scene · `SubtitleBar` — Subtitles for every voiced line: on the bottom edge of a scene, or at the bottom of a screen that has no scene · `Takeaways` — The closing list of key messages, shown in the dark register before the course ends · `ThoughtCards` — Chapter 8: the learner's hesitation, as thoughts, then the common reasons people stay silent · `Timeline` — The Chapter 8 "Seven years earlier" timeline, shown in the dark register · `TraitTags` — Floating tags that describe a character while the Narrator introduces them (Erica in Chapter 4)
- **Navigation**: `ChapterList` — The chapter list on course home and in the Chapters dialog · `CourseHeader` — The 72px top bar · `PlayerBar` — The 76px bottom bar on every story screen: media controls on the left, what to do next in the middle, Back/Next on the right · `ProgressBar` — Course progress as a continuous bar; assessment progress as 10 segments
- **Overlays**: `ChaptersMenu` — What the Chapters button in the header opens: the ChapterList inside a Dialog · `Dialog` — A modal for confirmations and the Chapters list (static preview shown here) · `HelpDialog` — What the Help button opens: how the controls work and how to use the course with a keyboard · `Notice` — A one-line system message under the header: information (soft) or a problem (warning)
- **Layout**: `HeroPanel` — The large soft panel on course home: headline, intro, the cast, the main actions, and Erica's cut-out on the right · `ScreenLayout` — The shell every screen uses: header, main area, footer, and the two split layouts from the style frames · `StartGate` — The first screen after launch
