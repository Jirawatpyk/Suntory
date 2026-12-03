> Copied from the Style guide design system (version 1796272073-ceab) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# StartGate

The first screen after launch. Browsers block sound until the learner clicks, so nothing plays before **Start course**.

## Use
- Shown on every launch, before anything else. Three short facts with icons: sound or subtitles, duration and saving, pass mark. On-screen text only.
- The button click lets the browser play sound. A first visit goes on to course home; a return visit resumes on the screen the learner left (`spec/behaviour.md`, SH-01 and SH-07).
- If a recording can't load or play, continue with subtitles on and show a Notice ("Sound didn't load. Subtitles are on so you can keep going.").

## Coming back (v1.3.1)
When saved progress exists, the heading reads "Welcome back" and the button resumes where the learner stopped. The gate has no footer (see ScreenLayout).

## Where the place is (v2.5.9)
From the board "Welcome back on a phone", approved 2 Dec 2026. On a return visit to a screen of the course, a line under the heading says where the place is ("We’ve kept your place in Chapter 2." / "… in the Final Assessment."; `sf-lead`, default text colour, 8px closer to the heading) and the button names it ("Resume Chapter 2", "Resume Final Assessment"). A learner who left from course home sees "Resume course" and no line. No Notice follows on the screen: the gate has already said it. On a narrow phone a long Resume wraps inside the card, text to the left, the card never wider than the screen.

## Time left (v2.5.11)
On a return visit the duration fact gives the time left, not the whole course: "About N minutes left." (the chapter reached furthest in full, the chapters after it and the Final Assessment unless it is passed, never more than the whole course). With only the Final Takeaways or the closing screen left it gives no minutes. A first visit and a review visit keep "About 35 minutes.". A place on the closing screen has no name, so the button reads "Resume course" and no line names a place.

## Background (v1.3.1)
No picture. The HeroPanel's wave (`sf-wave`) runs along the bottom edge of the screen, full width, behind the card, so the gate belongs with course home. The same on the "Your progress is saved." screen after Leave course.
