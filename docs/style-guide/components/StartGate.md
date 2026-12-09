> Copied from the Style guide design system (version 1796825966-5ef1) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# StartGate

The first screen after launch. Browsers block sound until the learner clicks, so nothing plays before its button (**Open the course** on a first visit).

## Use
- Shown on every launch, before anything else. Three short facts with icons: sound or subtitles, duration and saving, pass mark. On-screen text only.
- The button click lets the browser play sound. A first visit goes on to course home; a return visit resumes on the screen the learner left (`spec/behaviour.md`, SH-01, SH-07 and SH-37).
- If a recording can't load or play, continue with subtitles on and show a Notice ("Sound didn't load. Subtitles are on so you can keep going.").

## A card on a veil over the screen it opens (v2.23.0)
From the board "Start gate", direction A, approved 7 Dec 2026 and built in the course. The gate is a card on a veil over the screen its press opens, so the learner meets Erica and the course's hook before the press, and the press itself opens the course: nothing jumps from the gate to course home.
- **Behind the veil, course home** (a first visit, a review visit, a return whose place is course home): drawn as it is, at its end and still (nothing of it arrives, and nothing replays when the veil goes), out of reach (`inert`) and hidden from screen readers (`aria-hidden`). No sound, no clip and no welcome until the press. Erica stays sharp; the headline is blurred 1.5 px, the rest of the hero 4 px, the chapter list 6 px and tinted to half strength, so its rows never look like controls; course home's own Start is hidden until the veil clears. The veil itself is `sf-bg-canvas` at 38% over all of it. The blur is on course home's own parts, not a backdrop filter, so every browser draws it the same.
- **Behind the veil, a chapter's place** (a return to a chapter): that chapter's opening picture as ChapterIntro crops it, with its character if it has one, blurred 3 px under a soft fade on its left; the card stands on the left, where the opening keeps its words.
- **Where the card stands:** from 1024 px wide over the chapter list (on the right), so Erica and the headline show; on stacked layouts (an upright tablet, a phone) at the foot, Erica's face above it; from 768 to 1023 px wide on its side, a smaller card (430 px) on the right. A card taller than the room scrolls inside the veil and never loses its top. The veil fills the window under the header and any notice row, so the gate never scrolls.

## The card (v2.23.0)
- White (`sf-panel`), up to 560 px wide, `sf-shadow-lg`, no border; 40/44/36 px padding (28/22/24 on a phone, 22/18/20 under 360 px).
- No eyebrow: the header already names the course.
- The heading `sf-title` at 30 px (24 px on a phone, 22 px under 360 px); the place line on a return visit `sf-lead` at 18 px (16 px on a phone), close under it.
- The three facts at 17 px (15 px on a phone), each with its icon in a 40 px circle (34 px on a phone) of `sf-bg-soft` with the icon in `sf-fg-accent` (4.9:1). A fact's last words keep together (`text-wrap: pretty`).
- One primary button, `sf-btn--lg`: Open the course (a first visit and a review visit), Resume Chapter N, Resume Final Assessment, Resume course.
- The card's heading comes first in the screen, so it is the one heading a screen reader meets and the one focus goes to; the button is the only control in the screen (Help stays in the header and makes no sound).

## Motion (v2.23.0)
- The card rises (5 px, `sf-dur-slow`) and its rows (the heading, the place line, the three facts, the button) follow in turn, 90 ms apart from 0.2 s, once; at rest by about 1 s. Nothing loops, so the gate has no pause control (the wave that swayed behind the card and its "Pause background motion" button, v2.7.0, are gone).
- The press: the card lifts 12 px and fades (`sf-dur-fast`); then the veil, the blurs and the list's tint clear (`sf-dur-slow`, from `sf-dur-base`), and on a phone course home's bar with Start fades in with them; then course home wakes: the welcome, Erica's clip, focus on its heading.
- A resume: the card lifts and fades, then the screen transition into the place.
- Reduced motion: the card is at rest at once and the press clears the veil at once.

## Coming back (v1.3.1)
When saved progress exists, the heading reads "Welcome back" and the button resumes where the learner stopped. The gate has no footer (see ScreenLayout).

## Where the place is (v2.5.9)
From the board "Welcome back on a phone", approved 2 Dec 2026. On a return visit to a screen of the course, a line under the heading says where the place is ("We’ve kept your place in Chapter 2." / "… in the Final Assessment.") and the button names it ("Resume Chapter 2", "Resume Final Assessment"). A learner who left from course home sees "Resume course" and no line. No Notice follows on the screen: the gate has already said it. On a narrow phone a long Resume wraps inside the card, text to the left, the card never wider than the screen.

## Time left (v2.5.11)
On a return visit the duration fact gives the time left, not the whole course: "About N minutes left." (the chapter reached furthest in full, the chapters after it and the Final Assessment unless it is passed, never more than the whole course). With only the Final Takeaways or the closing screen left it gives no minutes. A first visit and a review visit keep "About 35 minutes.". A place on the closing screen has no name, so the button reads "Resume course" and no line names a place.

## The goodbye screens
Since v2.26.0 the screens after Leave course and after Finish in a review visit are CompleteCard's light card (CompleteCard, “Light: the goodbye pair”) on the HeroPanel's wave, still. StartGate keeps `sf-start`.

## Words (v2.23.2)
A first visit's button reads "Open the course" (board decision G7, decided by DxT 8 Dec 2026): the press opens the course, and course home's own main button, right after the gate, is "Start course", so the two no longer say the same thing one after the other.
