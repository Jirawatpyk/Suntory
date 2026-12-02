> Copied from the Style guide design system (version 1796152223-7780) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# StartGate

The first screen after launch. Browsers block sound until the learner clicks, so nothing plays before **Start course**.

## Use
- Shown on every launch, before anything else. Three short facts with icons: sound or subtitles, duration and saving, pass mark. On-screen text only.
- The button click lets the browser play sound. A first visit goes on to course home; a return visit resumes on the screen the learner left (`spec/behaviour.md`, SH-01 and SH-07).
- If a recording can't load or play, continue with subtitles on and show a Notice ("Sound didn't load. Subtitles are on so you can keep going.").

## Coming back (v1.3.1)
When saved progress exists, the heading reads "Welcome back" and the button resumes where the learner stopped. The gate has no footer (see ScreenLayout).

## Background (v1.3.1)
No picture. The HeroPanel's wave (`sf-wave`) runs along the bottom edge of the screen, full width, behind the card, so the gate belongs with course home. The same on the "Your progress is saved." screen after Leave course.
