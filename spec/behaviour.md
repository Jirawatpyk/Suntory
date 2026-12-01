# Behaviour specification

What the course does. How it looks is in the Style guide; what it says to the LMS is in `technical.md`. Marks (`test`, `eye`, `manual`, `gap`, `todo`) are explained in `README.md`.

Built so far: the course shell and templates T01 to T08 and T11. T09, T10 and T12 are listed at the end; each gets its section in its Plan step.

## 1. Course shell

### Opening, order and locks
- **SH-01** `test` The course opens on the start gate. A first visit reads "Before you start" and its button opens course home; a return visit reads "Welcome back" and resumes on the screen the learner left (course home, if they left from there).
- **SH-02** `test` Chapters unlock in order and the Final Assessment after Chapter 8. A locked screen cannot be reached from the Chapters list, the home page or by any jump.
- **SH-03** `test` The first time on a screen, Next is locked until the screen is done: the narration has been heard, or the activity is finished. A screen that has been done can always be passed.
- **SH-23** `test` Back goes to the screen before, also across a chapter boundary; from the first screen it goes to course home. Questions, the result and hubs have no Back.
- **SH-04** `test` Whenever Next is locked, the footer status says why, in words ("Listen, then vote.", "Choose an answer.").
- **SH-05** `test` The screens of a chapter follow the storyboard's order; the last screen of a chapter leads to the next chapter's opening screen, and the last screen of the course back to course home.
- **SH-06** `test` A chapter's opening screen has no narration: Next is open at once and the status reads "Select Next to begin." It carries one sentence about the chapter.

### Saving and coming back
- **SH-07** `test` Reopening the course resumes on the screen the learner left, with the notice "Welcome back. We’ve kept your place in Chapter N."
- **SH-08** `test` Saved progress that names a screen which no longer exists never loses the learner's place in the chapter: it falls back to the first screen after that chapter's opening screen, or to the start. Progress saved on `z-stub` (the one placeholder after the assessment until 1 Dec 2026) resumes on the closing screen `z-closing`.
- **SH-22** `test` Saved progress that cannot be read (broken text, a field of the wrong kind) never stops the course: what can be read is kept, the rest starts fresh, and no error is shown to the learner.
- **SH-09** `test` Subtitles and mute choices are remembered across screens and visits.

### Screen changes
- **SH-10** `test` On every screen change, keyboard focus moves to the new screen's heading and nothing from the last screen is left to be announced.
- **SH-11** `test` Leaving a screen stops its sound.

### Chapters menu, Help, Leave, Start over
- **SH-12** `test` The Chapters menu shows progress and lets the learner reopen any chapter that is done (at its opening screen) and the current chapter (at the furthest screen reached); the new screen takes focus on its heading. Esc closes the menu and focus returns to the Chapters button. Since 2 Dec 2026 (course shell boards): the chapters sit two to a row, read left to right; under them, side by side, the Final Assessment and the Final Takeaways. Each of these two rows is locked (lock, "Unlocks after Chapter 8" / "Unlocks after a pass"), open (an arrow; the assessment shows its minutes), started (an arrow and "In progress") or done (a tick; the assessment shows the best score, the takeaways "Done"); the tick never shows before it is done. The menu closes with ✕ beside its title, which has the focus when it opens; Leave course and Course home are its buttons.
- **SH-13** `test` Course home in the Chapters menu stops the sound and opens course home with focus on its heading. The place in the course is kept: Resume goes to the furthest screen reached.
- **SH-14** `test` Help opens and closes; Esc closes it. It closes with ✕ beside its title, which has the focus when it opens; it has no other button. On a phone it leaves out "Using a keyboard" (board approved 2 Dec 2026).
- **SH-15** `test` Leave course asks first, with the safe action (Stay) focused and first. Leaving saves, hides the header and footer, then shows "Your progress is saved." with no notice left over from the screen before (a save or connection warning stays); the window closes itself where the browser allows.
- **SH-24** `test` Leave course can be reached from every screen after the start gate: in the Chapters menu on story screens, and as a header button on course home, the questions, the result and the review (they have no Chapters menu). Both open the same question (SH-15).
- **SH-16** `test` Start over asks first, clears progress and puts focus on the course home heading. It is not offered once the assessment is passed.
- **SH-25** `test` A double click on Next or Back moves one screen only: a press within 0.4 seconds of a screen change is ignored.
- **SH-26** `test` While a dialog is open (Chapters, Help, Leave, Start over) the narration waits, and it carries on when the dialog closes; a pause the learner made stays. Esc closes every dialog and focus returns to the button that opened it; if that button is gone (a dialog opened from another dialog), to the first header button.
- **SH-27** `test` Notices share one row and are ranked: not connected (LMS-19, LMS-21) over save failed (LMS-06) over sound failed (AU-12) over review mode (LMS-23) over welcome back; a lesser one never replaces a greater one. Welcome back clears on the next screen; a warning stays until its cause is gone.
- **SH-28** `test` Everything announced after an action goes through the course's one fixed live region; subtitles are never announced. The reason under a locked Next is the button's description, not an announcement.
- **SH-29** `test` With reduced motion: no fades or draws, and scrolling to feedback is instant.
- **SH-30** `test` If a dialog's body scrolls (Help on a phone), the body itself is a Tab stop so it can be scrolled by keyboard, unless it is a list of links that scrolls as the keyboard moves along it (Chapters). A single switch in a body of text does not count: Help, which holds the Background music switch since 1 Dec 2026, stays a Tab stop. The title and ✕ of a panel (Help, Chapters) stay above the body while it scrolls.
- **SH-32** `test` No dialog has a scroll bar at 1280 × 720, 1024 × 700 or 768 × 1024 (Help and Chapters are 760px wide since 2 Dec 2026). On a phone and in a short window only a dialog's body scrolls, never the page behind it. At every size nothing in a dialog scrolls sideways, and in the Chapters menu the chapter marks line up with the title and the text above them (a row's fill reaches 12px past them).
- **SH-31** `test` The course data is checked when the course loads, not when a screen is reached. Each template says what it needs from its screens; every problem is written to the console once, with the screen's id. A check never stops the course: data of the wrong shape is itself reported. A screen that cannot be shown from its data (a missing line, an answer that is not one of the choices, an unknown template) is replaced by its title with Next open; a screen that can be shown with a fault in it (a phrase that is not in its line) is shown. The shipped data has no problem.
- **SH-17** `test` Hub screens (start gate, course home, result, review answers) have no footer and carry their buttons in the content. Every screen in the sequence has the footer. Beside "Erica and 3 colleagues" the hero shows the faces of the other three people of the Chapter 1 choice, taken from its data, so home and Chapter 1 always show the same people.

### Whole course
- **SH-18** `test` No screen logs an error to the browser console.
- **SH-19** `test` Every screen has exactly one main heading, and at opening it fits 1280 × 720 without page scrolling and 390 px without sideways scrolling.
- **SH-20** `test` Every screen and dialog passes the automated accessibility check (axe, WCAG 2.1 AA) at 1280 and 390 px.
- **SH-21** `manual` The course works with a keyboard alone and with a screen reader (NVDA, VoiceOver), in Chrome, Edge and Safari. `npm test` runs in Chromium; CI also runs every test in Firefox and in WebKit (the engine of Safari), allowed to fail until their first runs have been read (`BROWSER=firefox` or `BROWSER=webkit npm test` runs them locally). Real Safari, Edge and the screen readers stay manual.

## 2. Narration and the player bar

- **AU-01** `test` Every voiced line is shown as a subtitle while it plays. The Subtitles button hides and shows them. A screen that shows the spoken words in full where the learner is looking (vote feedback, chapter summary: VT-04, VT-08) shows no subtitle bar for them.
- **AU-02** `test` Mute silences the course and switches subtitles on.
- **AU-12** `test` A recording that fails to load or to play never blocks the learner: a warning shows, subtitles come on, the Subtitles button shows on, the choice is kept, and the line runs on its text timing.
- **AU-13** `test` While Mute is on, Subtitles stays on and cannot be switched off: the button shows on, does not react, and a tip and an announcement say why. Unmuting frees it. (With no sound the subtitles are the narration.)
- **AU-14** `test` No sound plays before the learner presses the start-gate button.
- **AU-15** `test` Pause does not carry over: a new screen starts playing. Unmuting leaves subtitles on; an earlier "off" is not restored.
- **AU-16** `test` Everything a screen ties to the Narrator's words (a subtitle cue, a trait, a lesson, the side of the triangle that is taken away) follows one clock that counts in words. Without a recording the clock is even. With a recording, `COURSE.timing` may give the second at which a phrase is spoken, and the clock passes through those points; a line with no entry is timed evenly over its recording. The table is checked at load (the line exists, the phrase is in it, the seconds go up). `node tools/cues.cjs` lists the lines that need a time after recording.
- **AU-17** `test` Listen, then act: a template waits for the Narrator in one way (`ctx.listen`). On the first visit the screen is waiting until the lines end, the footer says why, and Next stays locked; on a completed screen the lines play and nothing waits.
- **AU-03** `test` Pause holds the narration and everything timed to it. The button then reads Play (icon and name change; it is not a pressed toggle).
- **AU-04** `test` Replay starts the screen's narration again from its first line and plays, also when paused.
- **AU-05** `test` Replay replays narration only. It never resets an activity: a vote, a decision or an answer stays as it is, and after one the narration that replays is its feedback.
- **AU-06** `test` After the last line the button reads Play, and Play runs the narration again.
- **AU-07** `test` When there is nothing to replay, Replay and Play are marked unavailable and do nothing: a screen with no narration, a return visit on which nothing is played (an inbox or a vote left part-way or already finished), the Chapter 2 question once its answers are on the screen, and after the learner closes a feedback they had opened again.
- **AU-08** `test` A long line is shown as cues of at most 140 characters, cut at sentence ends; never inside a number or after an abbreviation; one long sentence is cut at a comma. No word is lost.
- **AU-09** `test` While a recording is still loading, Pause, Play and Replay keep the line in step with the recording.
- **AU-10** `test` Every spoken line in the course is the VO script's line, word for word, under the same ID. A line ID is used once. Since 25 Nov 2026 the script is v1.2 (Suntory's review of 24 Nov; DxT's draft, waiting for sign-off). A research figure is never part of a recorded line (Suntory, 24 Nov): it is on-screen text with its source (CB-07).
- **AU-11** `manual` With real recordings, each line's subtitle and timed elements stay in step with the voice. No recordings exist yet (after script lock).
- **AU-18** `test` Music belongs to a chapter (decided 1 Dec 2026): each chapter names one loop in the course data, `calm` or `tension` (files `music-<name>.mp3`, made with Gemini). It starts on the chapter's first screen. The start gate, course home, the goodbye screen and the Final Assessment (questions and result) have none: home and the gate have no footer with Pause and Mute, and the assessment needs the learner's attention. Mute and the music switch are remembered across them. The Final Takeaways have `calm`.
- **AU-19** `test` The music runs on across the screens of a chapter, and across chapters with the same loop, without starting again (Replay does not restart it either; after a pause it comes back over 1 s). When the loop changes, the old one fades out over 1.5 s while the new one fades in over 1 s; leaving for home fades it out.
- **AU-20** `test` While the voice-over speaks, the music is lowered by 6 dB (a gain of one half on top of the mix) in 0.3 s. It comes back over 0.6 s once the voice has been silent for 1 s, so short gaps between lines do not make it rise and fall.
- **AU-21** `test` Pause holds the voice-over, the music and the ambient sound together; Play and Replay start them again, and so does a new screen. A dialog (Help, Chapters, Leave) holds them while it is open, also when no narration is playing. Mute silences all of them and Unmute brings them back. A loop that is still fading out goes at once on Pause or Mute. The device volume sets the level (no volume slider).
- **AU-22** `test` A screen may give its own music (another loop, or none) and an ambient loop (`ambient`, files `ambient-<name>.mp3`, about −36 LUFS). Ambient sound is not lowered under the voice; it fades out (0.6 s) when the learner leaves the screen.
- **AU-23** `test` Music and ambient sound are background only: no sound carries meaning, and a missing file or a browser that refuses to play leaves the course quiet, with no warning and no error, and never holds the learner up. Chapters 1 to 4, 6 and 7 use `calm`; Chapters 5 and 8 use `tension` (DxT's choice, to change in the data).
- **AU-24** `manual` With the Gemini files in place: each loop lasts at least 2 minutes and is seamless or ends in near silence (an MP3 loop has a short gap at its join), the levels are as the Style guide sets them (measured with a LUFS meter), the voice stays clear over the music on laptop and phone speakers, and the first chapter's music does not start loud. In the LMS the levels run through Web Audio; opened from disk the course uses the elements' own volume. Checked on a real iPhone (sound after the start gate, after the screen has been locked, and with the ringer switch on silent). No music files exist yet.
- **AU-25** `test` Help has a "Background music" switch (On by default; a toggle button with its pressed state and a label). Off silences the music and the ambient sound but not the voice, and needs no subtitles; the choice is kept with the other preferences (suspend_data), so it survives a reload and a later visit. A stored Off (or Mute) is applied at the start gate, before any loop is made, so a returning learner hears no blip. Switched inside Help, the change is heard when Help closes (Help holds the music). UI sounds, when they are made, follow Mute, not this switch. The start gate's first line says that music can be switched off in Help. Added 1 Dec 2026 after review: Mute alone would leave a learner who wants the voice without music no way to get it, and it forces subtitles on.

## 3. Layout that is checked by test

How things look is the Style guide's. These are the positions a test can hold.

- **LY-01** `test` In every state of every built screen, with no notice showing, nothing needs page scrolling at the desktop sizes of the matrix (LY-14): 1280 × 720, 1280 × 620, 1366 × 640, 1024 × 700 and 1024 × 768.
- **LY-02** `test` On a window larger than the stage, the stage is centred and dialogs stay inside it.
- **LY-03** `test` At 390 px no screen scrolls sideways, and each template restacks as its section says.
- **LY-04** `test` The subtitle has one place per kind of screen: the bottom edge of a scene (under the scene below 1024 px); the bottom of the screen where there is no scene; the bottom of the reading pane in the inbox. Where that place is out of view, LY-18 applies.
- **LY-05** `test` A notice sits in its own row between the header and the screen, inside the stage; a scene still fits with a notice showing. On a screen that fills the stage, a notice may make the page scroll by the height of its row; the header and the footer stay in place. "Welcome back" leaves at the learner's first action on the screen; the warnings stay until their cause is gone.
- **LY-06** `test` The footer status sits right beside Back and Next on every screen that has a footer.
- **LY-07** `test` A scene keeps its shape and stays above the footer; nothing covers a character's face or leaves the scene; a lesson card is as wide as its words. On course home, from 1100 px, Erica stands in the hero (at least 0.8 of its height) and its words stay at least 16 px clear of her at every window size: the width of the words and her height both follow the hero's width, so a narrow or tall window never puts her on the text; under 1100 px she is left out (changed 1 Dec 2026: before, she stood on the text in some windows, and a first fix hid her under 1280 px, which hid her on a common 125 % laptop screen).
- **LY-08** `test` Course home fills the stage with no footer; the start gate has the wave along its bottom edge and does not scroll.
- **LY-09** `test` At 200% zoom the focused answer stays visible between the header and the footer.
- **LY-10** `test` At 390 px: the story header has two rows; the Chapters menu, Leave and Help dialogs fit the screen. Leave and Start over stack their buttons with the safe action first; the Chapters menu keeps Course home and Leave course in one row under its list, and its ✕ is in view.
- **LY-11** `eye` Each screen looks balanced and finished at 1920, 1280, 1024 and 390 px (the UX/UI review, from screenshots).
- **LY-12** `test` Wherever the page scrolls, the feedback after a check, a vote or a decision is brought into view between the header and the footer, from its top when it is taller than the room; in the inbox on a phone the request the learner opens comes into view under the header. When the inbox feedback has been heard, focus goes to the next request only if that request is in view. The page is moved only when something arrives (and once as T08 opens in a very short window), never while a line is only playing, and never when the feedback has been heard (the learner may still be reading). Every template does this through one helper (`SF.chrome.show`).
- **LY-13** `test` A screen marked dark (Chapter 8 from the reveal, the Final Takeaways) turns the whole course dark: header, footer, dialogs and the ground around the stage. Course home, the start gate and "Your progress is saved." are always light. Dark screens pass the same checks as light ones (CT-01, CT-02, SH-20).
- **LY-14** `test` Window tiers. Phone: under 768 px wide. Tablet: 768 to 1023 px. Desktop: from 1024 px. Short: under 720 px high. Very short: 430 px high or less (a phone on its side, a small window at 200% zoom). On a phone, in a very short window and on an upright tablet under 900 px high the cards of a scene (lesson, traits, fact) sit under the picture at the full width, and a speech bubble is left to the subtitle. Every template is built and tested at the size matrix (what is designed at which size: LY-20): 1280 × 720, 1280 × 620, 1366 × 640, 1024 × 700, 1024 × 768 (desktop); 768 × 1024, 820 × 1180, 1000 × 700 (tablet); 390 × 664, 375 × 667, 360 × 640, 320 × 568 (phone); 844 × 390, 640 × 360 (very short). At every size in the matrix, on every built screen, before and after the learner acts: no sideways scroll, and no badge or button sticks out of the box it is in; and at the desktop sizes no page scroll (LY-01).
- **LY-15** `test` Below 1024 px wide, and in a desktop window up to 800 px high, the stage fills the window's height: the header is at the top of the window and the footer at the bottom. On every size where they stay on the window, the header does not move from one screen to the next, nor when a screen's feedback arrives.
- **LY-16** `test` On a phone the footer has two rows down to 320 px: the status line, then the five player buttons and Next in one row. Targets are 44 px down to 340 px wide and 40 px below that. The header and the footer together never take more than half of the window's height while they stay on the window.
- **LY-17** `test` In a very short window the header and the footer scroll with the page instead of staying on the window.
- **LY-18** `test` A subtitle is never out of view while its line plays. Where its own place is below the fold, it docks: fixed just above the footer (the bottom of the window when the footer has scrolled away), on a solid ground, as wide as the screen allows. Its place is looked at again at every line and when the window changes size. When the lines end, the last words go back to the subtitle's own place and no longer lie over the screen. Its place is also looked at again as the page scrolls, so a docked subtitle stays above the footer when the footer comes into the window. A subtitle in its own place covers no text and no control; a docked one may cover what is at the bottom of the window for as long as its line plays, as the learner can scroll under it.
- **LY-19** `test` A tablet held upright (768 to 1023 px wide, at least 900 px high) uses its height (board row "tablets held upright", light version, approved by Tao on 23 Nov 2026). A scene is a taller cut of the same picture (4:3); its lesson, traits and speech bubble are on the picture as on a desktop, each at most 36% of the picture wide so that none covers a character (a character takes more of this cut's width, so a speech bubble may name its own place for it in the data, `bubble.upright`; none overlaps a character's picture), and the subtitle sits under the picture. The question's scenario column is nearly as wide as its answers (0.85 to 1), and the badge of a checked answer sits under the answer, as on a phone. The fraud triangle is drawn larger (340 px) with larger idea rows and answer pictures. Nothing is centred top to bottom: these screens fill in steps, and what is on the screen never changes place. Not designed: the vote (its picture is a tall strip), and the ground left empty under a scene and under the triangle.
- **LY-20** `eye` Three levels of care per window size (decided by Tao on 1 Dec 2026), so that no screen is designed for every size. *Designed*: a template's design board has artboards at three reference sizes, 1280 × 720 (desktop), 768 × 1024 (tablet held upright) and 390 × 664 (phone held upright), with its main states; Tao approves them, and at these sizes the screen must look as approved. *Must work*: every other size of the matrix (LY-14) is tested, not designed: nothing sticks out, nothing is cut, no sideways scroll, every screen can be finished, and the desktop sizes have no page scroll (LY-01); a screen that works there but looks less good is a Minor finding, fixed only when time allows. *Works, not designed*: a phone on its side (844 × 390, 640 × 360) and widths under 360 px (320 × 568); they are kept in the tests so that they never break, but no design work goes into them and no layout change is made for them alone. The QA Checklist names the same three levels.
- **LY-21** `test` Every kind of on-screen text has a longest allowed length in characters (`SF.engine.limits`, decided 1 Dec 2026): chapter title 45, chapter sentence 130; lesson 75, trait 40, name tag 20 and its role 40, fact 73, a line shown as a speech bubble 80; request subject 50, sender 40, paragraph 220, Check step 80, Ask step 60; vote statement 142; scenario 215, chat message 90, a question under a scenario 60, a question with no scenario 130, option 86, feedback 201, review title 40; triangle side name 15, lead line 43, key words 28; a person's name 15 and role 40 (T07, added 1 Dec). Each built template is shown with all its texts at these lengths, at the designed sizes and the smallest desktop (1024 × 700), before and after the learner acts: nothing sticks out or is cut, no sideways scroll, no page scroll on a desktop (the Review answers list scrolls by design). A longer text still shows, but the course data check warns, so it is caught before it reaches a layout nobody has checked. Where a limit equals the longest text the client has sent so far (fact, option, feedback, the triangle's texts), the layout has no room to spare: a longer text needs a layout change, not just a new limit. Spoken lines are not limited here: the VO script sets them.
- **LY-22** `test` One way to cut a picture: where a frame may cut a picture, the data gives `crop: 'x% y%'` beside it (the part to keep in view, as CSS object-position), and every template draws it with `SF.img`: a scene's `bg` (`crop` on the screen), a question's `picture`, a triangle side's `pic`, a vote's `pic`, a chapter's `img`. A crop in any other form, or still under its old names (`at`, `bgAt`), is reported by the data check. A speech bubble's place on an upright tablet (`bubble.upright`) is a position, not a crop, and keeps its own name.

## 4. Controls

- **CT-01** `test` Every control that can be used looks different under the pointer and shows the hand cursor; when only the fill changes, the change is one the eye sees (at least ΔE 5 in CIE Lab, compared by the colour that is seen). Every control that cannot be used (disabled, waiting) does not react. Checked in the light and the dark register.
- **CT-02** `test` Every control that can be used shows a visible focus mark when reached by keyboard.
- **CT-03** `test` Icon-only buttons in the header and footer show a tooltip with their own name on hover and on keyboard focus (focus is not checked by test).
- **CT-04** `test` A pressed toggle (Subtitles, Mute) and an outlined button on a white surface both show a hover.
- **CT-05** `test` "Correct" and "not correct" have one sign across the course, the Mark: a solid disc with a white tick or cross, hidden from screen readers, with its meaning given in words beside it. A template makes it with one function (`SF.mark`): the vote buttons after a vote (approved by Tao on 23 Nov, board row "one Mark"; the learner's vote also carries a badge "Your vote" at the end of the button, hidden from screen readers, which hear "your vote" already, so that a right vote and the expected answer the learner did not pick are told apart in words, not by a tint), the picture answers and the sides and names of the triangle. The answer options of the question show the same disc in their key. Two signs are not the Mark, on purpose: the head of a feedback panel keeps its light disc, because it stands on the dark panel; the chapter summary's small tick and cross say "Acceptable" and "Not acceptable" about a statement, not "correct" about the learner.

## 5. Templates

Each template has a state table, then its rules. Columns: what Next does, what the screen's own controls do, where keyboard focus goes, what is narrated, what is announced to a screen reader.

Back is the same in every table (SH-23), so it has no column. How each state looks (rest, hover, focus, pressed or selected, unavailable, waiting, and the marked result: correct, incorrect, expected) is in the Style guide, "States every control defines"; CT-01 and CT-02 check those looks on every control in every state listed here.

### T01 Start gate and course home

| State | Next | Controls | Focus | Narration | Announced |
|---|---|---|---|---|---|
| Start gate | No footer | One button (the press that lets sound play), Help in the header; a return visit reads "Welcome back" and resumes on the screen left (SH-01, SH-07) | Heading | None | A connection warning, if there is one (LMS-19, LMS-21) |
| Home, nothing started | No footer | Start course; chapter rows locked except the first; Leave course and Help in the header | Heading | None | Nothing |
| Home, in progress | No footer | Resume (goes to the furthest screen); rows open up to there; Start over | Heading | None | Nothing |
| Home, everything done | No footer | Rows all open; no Start over after a pass (SH-16). A closing button waits for T12 | Heading | None | Nothing |

Rules: SH-01, SH-05 to SH-07, SH-13, SH-16, SH-24.

### T02 Chapter opening

| State | Next | Controls | Focus | Narration | Announced |
|---|---|---|---|---|---|
| Any visit | Open at once | None of its own | Heading | None (one sentence on screen) | Nothing |

Rules: SH-06. The picture is decoration and hidden from screen readers.

### T03 Story scene

| State | Next | Controls | Focus | Narration | Announced |
|---|---|---|---|---|---|
| First visit, playing | Locked: "Listen, then continue." | Player bar | Heading (hidden) | The screen's lines in order | The hidden text alternative is there to read |
| First visit, finished | Open | Play replays | Stays | None | "You can continue." |
| Later visit | Open at once | Player bar | Heading | Plays again from the start | Nothing |
| Paused | As it was | Play resumes; Replay starts the screen's narration again (AU-04) | Stays | Stopped; the subtitle stays | Nothing |
| A recording fails | As it was | Subtitles button shows on | Stays | Runs on its text timing | The warning (AU-12) |

- **SC-01** `test` What belongs to a line (bubble, name tag, trait, lesson, fact) appears with that line, and words taken from the line appear when they are spoken. A long line may have more than one group of traits, stacked in one place.
- **SC-02** `test` At the end of a screen the kept items stay and only the last bubble shows; a lesson card stays to the end.
- **SC-03** `test` For screen readers the scene is one description of the picture followed by every line as "Speaker: text"; nothing in the moving scene can take focus.
- **SC-04** `test` At 390 px the order is scene, subtitle, then the items (a lesson before the traits of the same line when it is spoken first); where the header and footer stay on the window, an item that arrives below the fold while its line plays is brought into view (the subtitle docks above the footer if its own place has left the view); bubbles are not shown (their words are the subtitle).

### T04 Inbox decision (Chapter 3)

Design: the T04 proposal on the Course Screens Board (a mail client), approved by Tao on 12 Nov 2026. The three requests in a narrow list on the left; the open one in a white reading pane on the right, with Approve and Pause and check under its text. After a decision the pane keeps the request's heading and result and shows the feedback under it. No frame and no picture. On a phone it is one column and the pane sits under its request in the list.

| State | Next | Controls | Focus | Narration | Announced |
|---|---|---|---|---|---|
| Opening, first visit | Locked: "Listen, then choose." | Request A open in the pane; Approve / Pause not on the screen; the other rows cannot be opened | Heading | C3-02, with subtitles at the bottom of the pane | Nothing |
| A request open | Locked: "Answer all 3 requests to continue." | Approve / Pause in the pane | Stays (the request's heading when it was opened from the list) | None | Nothing |
| Just decided | Locked: "Listen to the feedback, then continue." | The pane shows the result and the feedback; no row can be opened; no subtitle | The result in the pane | Prefix + the request's line | Prefix, the line, the principles |
| Feedback finished, more to do | Locked: "Open the next request." | The next request is marked as ready in the list (accent edge, a pulsing dot); decided rows can be opened | The next request's row | None | "Open the next request." |
| All decided, last feedback finished | Open | Decided rows can be opened | Stays | None | "You can continue." |
| A decided request opened from the list | As it was | The pane shows its result and feedback | The request's heading | That request's line, no subtitle | Prefix and the line |
| Return, part-way | Locked: "Answer all 3 requests to continue." | The next undecided request is open in the pane | Heading | Not replayed | Nothing |
| Return, all decided | Open at once | The last request with its feedback | Heading | Not replayed | Nothing |
| Return, left during the last feedback | Locked until it has played again | The last request with its feedback | Heading | The last feedback again | Its text, then "You can continue." |

- **IB-01** `test` Three requests in a list, taken in order; the first is open in the reading pane. While the Narrator speaks for the first time the decision buttons are not on the screen and cannot be reached or pressed; they arrive when the learner can decide (as the votes in T11), and the line under them moves down to make room (no movement with reduced motion). The other requests cannot be opened yet, but every row stays readable.
- **IB-02** `test` A decision is marked on its row and in the pane, saved at once and cannot be changed. The feedback shows the reason, the Pause, Check, Ask steps where the request has them, and the principles under the request's heading, and focus moves to the request's result. No subtitle bar is shown for it: the panel holds the words. Where the line itself says the steps (C3-06), the reason is the line up to "Pause." and the steps are the rest of it; where it does not (C3-05 and C3-07, Suntory's wording of 24 Nov), the reason is the whole line. Request A then shows its Check and Ask steps as on-screen text only, read out to screen-reader users after the line; request C shows no steps, because its line says what to do itself (25 Nov).
- **IB-03** `test` When the feedback ends, the next request is marked as ready, the status and the announcement say "Open the next request." and focus moves to its row. It opens when the learner chooses it, not by itself: the feedback stays until then. Opening it puts focus on its heading.
- **IB-04** `test` Next opens when all three are decided and the last feedback has been heard, not before.
- **IB-05** `test` A decided request opens its result and feedback again from the list and replays its line. Focus moves to its heading.
- **IB-06** `test` Coming back: decisions are kept and the opening is not replayed; part-way, the next undecided request is open. With everything decided Next is open, nothing replays and nothing is announced. If the learner left during the last feedback, it plays again before Next opens.
- **IB-07** `test` Saved data that is not a valid set of decisions is ignored.
- **IB-08** `test` At 390 px the pane sits under its request in the list; in a wider window it returns to the right-hand column.
- **IB-09** `test` The principles shown are the storyboard's for each request.
- **IB-10** `test` A request that is not open and not decided is marked as not opened (heavier subject, a dot); the one that can be opened next is also named "ready to open" for screen readers. The dot pulses only without reduced motion.
- **IB-11** `test` The long bridge line C3-01 (80 words since VO script v1.2) plays on its own story scene before the inbox (board row "C3-01 on its own screen", approved by Tao on 25 Nov 2026), so the learner is not kept in front of a locked inbox. The lesson "Everyone has a part in preventing fraud." appears on the picture when the Narrator says it, then four of the things the line asks for, each as it is said, under the lesson (two columns from 768 px wide, so they end above the subtitle and both groups line up; a phone keeps a wrapping row); when the line turns to reviewing and approving, four more arrive under them ("If you review or approve a request", then what to do), and all eight stay. On an upright tablet the picture is a band three tenths of the window high and the lesson and the points sit under it, as on a phone. Every word on the scene is from the line, and Next opens when the line ends. Under a phone's picture the lesson comes first, as it is spoken first. The inbox then opens with the instruction C3-02 only.

### T05 Question (Final Assessment)

| State | Next | Controls | Focus | Narration | Announced |
|---|---|---|---|---|---|
| Open, nothing chosen | "Check answer", locked: "Choose an answer." | Four options; no Back, no Chapters; Leave course and Help in the header; the footer shows the running count "N correct so far" (QU-07) | Heading (question) | None | Nothing |
| An option chosen | "Check answer", open | Options can still change | The option | None | Nothing |
| Checked | Becomes "Next question" / "See your result"; ignores presses for 0.6 s | Options locked and marked | Stays on the button | None | Verdict, reason, principle, and the correct answer if wrong |
| Return to a checked question | Open | Locked and marked | Heading | None | Nothing |

- **QU-01** `test` A question opens with its header and steps, four options as a radio group, "Check answer" locked, no Back button and no sound. Its heading reads "Question N of M" for screen readers.
- **QU-02** `test` Choosing an option does not submit it; "Check answer" does nothing until one is chosen; arrow keys move, select and wrap round.
- **QU-03** `test` Checking marks the chosen and the correct option with an icon and a badge (each keeps its letter for screen readers), shows the feedback and its principle, reads them out with the correct answer, and saves the answer. Focus stays on the button.
- **QU-04** `test` The same button then reads "Next question", or "See your result" on the last question. A double click or a held Enter does not skip the feedback.
- **QU-05** `test` A checked answer is kept and locked after leaving. A choice that was never checked is not kept. Saved data that is not an answer counts as not answered.
- **QU-06** `test` A question with the wrong number of options, a bad answer key or an unknown principle is reported when it loads. A question names one or more principles: the nine of Chapter 3, or one of Suntory's own two names in its questions 9 and 10.
- **QU-07** `test` During the assessment the footer shows a running count ("N correct so far") after each checked question. Built and tested as it is; ask Suntory whether learners should see it (with storyboard round 2).
- **QU-08** `test` A question may have a picture of the situation. The scenario panel is then the picture, as tall as the screen allows; the tags sit on the picture and the scenario (with its message, if any) sits in a white card over the foot of the picture. The answer column stays at the top and nothing moves when the answer is checked. The picture is decoration: it has no text alternative and never holds what the learner needs to answer. At least 96 px of the picture stays in view at the tested window sizes. On a phone the picture is a 136 px strip above the card.
- **QU-09** `test` A question with no picture keeps the plain scenario panel (tags and words on the soft ground).
- **QU-10** `test` A question with no scenario and no picture (a question that is one sentence, as Suntory's question 8) has no scenario panel: its business area sits above the question, in one centred column of 880 px, and its heading points at no scenario. Added on 25 Nov 2026 with Suntory's questions, without a design board: to be shown to Tao.
- **QU-11** `test` The assessment is Suntory's questions 1 to 10 (received 24 Nov 2026), one per business area, word for word: area, title (the name in Review answers), situation, options, answer, feedback and principles. DxT's edits are two: question 2 loses "but independent verification is still required", and "P&C" reads "People and Culture". One feedback text serves a right and a wrong answer. Two principles are shown as two, under "Principles:". Together the questions use all nine Chapter 3 principles.

### T06 Result and review

| State | Next | Controls | Focus | Narration | Announced |
|---|---|---|---|---|---|
| Not passed | No footer | Retake assessment (primary), Review answers; Leave course and Help in the header | Heading | None | The heading carries "not passed" and the score |
| Passed | No footer | Continue (primary), Review answers | Heading | None | The heading carries "passed" and the score |
| Review answers | No footer | Each question opens and closes; Back to your result | Heading | None | Nothing |
| Return to the result | Same as before | Same | Heading | None | Nothing |
| Opened with a question unanswered | — | The learner is taken to that question (RS-07) | That question's heading | None | Nothing |
| Passed earlier, answers now lower | No footer | As Passed; the heading shows the best score (RS-05) | Heading | None | Nothing |

- **RS-01** `test` An attempt is scored once. Coming back to the result counts no new attempt.
- **RS-02** `test` Not passed: "Not this time.", the score, Review answers and Retake assessment. The screens after the result stay locked, even if saved progress had them open, and course home offers "Resume Final Assessment".
- **RS-03** `test` Retake clears every answer and puts progress back at question 1, so the assessment cannot be skipped.
- **RS-04** `test` Passed: "You passed.", the score and Continue, with no Retake. Continue goes on to the Final Takeaways.
- **RS-05** `test` A recorded pass stands: answers that no longer pass do not lower it.
- **RS-06** `test` The pass mark is 80%: 8 of 10 correct passes, 7 does not.
- **RS-07** `test` If a question is unanswered, nothing is scored and the learner is taken to that question.
- **RS-08** `test` Review answers lists every question in order: wrong ones open with the learner's answer, the correct answer and the feedback; right ones closed. A question opens from the keyboard. Back to your result returns to the same result with focus on its heading, and is offered above and below a list of more than three.
- **RS-09** `test` The result heading carries the outcome and the score for screen readers.

### T11 Vote and chapter summary (Chapter 7)

Design: proposal B on the Course Screens Board, approved by Tao on 12 Nov 2026. One soft frame: the statement card (icon, "Statement n of 5", progress steps, the words), the two votes and the feedback on the left, the picture of the situation on the right. On a phone the picture is a band above the card and the votes stack.

| State | Next | Controls | Focus | Narration | Announced |
|---|---|---|---|---|---|
| Statement 1, first visit | Locked: "Listen, then vote." | No votes on the screen; the instruction's subtitle on the frame | Heading (statement) | C7-01 | Nothing |
| Ready to vote | Locked: "Choose Acceptable or Not acceptable." | Both votes arrive and are open | Stays | None | "Choose Acceptable or Not acceptable." after the instruction |
| Just voted | Locked: "Listen to the feedback, then continue." | Both locked and marked; feedback under the votes; no subtitle | Next | The statement's line | Verdict, the line, the principle |
| Feedback finished | Open | Locked | Stays | None | "You can continue." |
| Return before voting | Locked | Both votes open; the instruction is not replayed | Heading | None | Nothing |
| Return after voting | Open at once | Locked and marked | Heading | The line plays again, no subtitle | Nothing |
| Return, left during the feedback | Locked until it has played again | Locked and marked | Heading | The line again | "You can continue." when it ends |
| Summary, first visit | Locked until C7-07 has played | The closing words only; no subtitle | Heading | C7-07 | "You can continue." |
| Summary, line finished | Open | The five statements with their answers arrive | Stays | None | Nothing more |
| Return to the summary | Open at once | Words and list from the start | Heading | C7-07 plays again | Nothing |

- **VT-01** `test` Statement 1 opens with the instruction: the votes are not on the screen and cannot be reached or pressed. The instruction is heard once; coming back before voting does not replay it.
- **VT-02** `test` In a window at least 768 px wide a statement of more than 120 characters takes the smaller heading (22 px), and on a phone 16 px against 18 px, so that both votes stay above the footer at 390 × 664, so that its feedback stays in the frame at 1280 × 720 (statement 4 since storyboard v5.2). When voting opens, both votes arrive (a short fade, none with reduced motion) and can be used, they carry no tick or cross, Next is locked with the reason, the instruction's subtitle is cleared and screen-reader users are told.
- **VT-03** `test` A vote is marked as the expected answer or not, saved at once and cannot be changed; it is not scored and nothing about it goes to the LMS. After a vote that is not expected, the other button is marked as the expected answer.
- **VT-04** `test` The feedback is the voice-over line with its principle, under the votes. It is read out once, drawn once (it does not flicker when the Narrator finishes), and focus moves to Next. No subtitle bar is shown for it, also on Replay: the panel holds the words.
- **VT-05** `test` Next opens when the Narrator has finished the feedback. On a later visit it is open at once. A vote saved before the feedback ended waits for the feedback again.
- **VT-06** `test` A vote can be cast from the keyboard.
- **VT-07** `test` Saved data that is not a vote counts as no vote.
- **VT-08** `test` The chapter summary shows the closing line in full while it is read (its first sentence as the heading, the rest under it, same words and order) with no subtitle bar. When the Narrator has finished, the chapter's statements arrive, each with its picture and its expected answer; on a later visit they are there from the start. Nothing is counted. Next opens after the line, and the chapter is then done.
- **VT-09** `test` Each statement's feedback line opens with its expected answer, and its principle is one of the nine.
- **VT-10** `test` Each statement has its own picture and icon, and the steps show which of the five it is. The picture and icon are decoration: they are hidden from screen readers and the statement is complete without them.

### T07 Character choice (Chapter 1, who is committing fraud)

Design: option A of the board row T07 (approved by Tao on 1 Dec 2026). The question card above four person cards: four in a row from 1024 px, two by two below that. On a phone the pictures are short (head and shoulders) and the question has no "Question" row, so the question and the four cards fit 390 × 664 with no scrolling. Option B (a list) and option C (one person at a time) were turned down: C hides the comparison, which is the point of the question. Changed after the review, different from the board: the reveal is teal, not amber; the cards wait dimmed; the question loses its "Question" row once the learner has chosen (on a phone the question goes and the cards become chips); the panel has two columns from 1024 px.

Content: lines C1-01 to C1-09 of VO script v1.2, word for word; names and roles from storyboard v5.2 (set by Suntory on 24 Nov 2026). Jamie has no voice of her own; the Narrator introduces her (C1-04). On-screen words drafted by DxT, not yet reviewed by Suntory: "Question", "Your choice", "It was Erica", "Picture to come". Alex, Jamie and Ryan wait for their Grok images (characters B to D); until then each card shows a grey stand-in with "Picture to come". Every picture is a cut-out of the whole figure on a clear ground; the card shows only its top (head and shoulders) at every card height, never the full figure. While the people are introduced the cards are dimmed, except the one being introduced.

| State | Next | Controls | Focus | Narration | Announced |
|---|---|---|---|---|---|
| Introductions, first visit | Locked: "Listen, then choose." | The question and the four cards; the cards wait (cannot be chosen); the person being introduced is outlined | Heading | C1-01 to C1-06 | Nothing |
| Ready to choose | Locked: "Choose one person." | The four cards are open; the subtitle is cleared | Stays | None | "Choose one person." |
| Just chosen | Locked: "Listen, then continue." | All four locked; the choice outlined with "Your choice"; shorter pictures; the panel under the cards | Next | C1-07, C1-08, C1-09 | Each line as it starts |
| The reveal (from C1-08) | Locked | Erica outlined in teal with "It was Erica" (a magnifier icon); the learner's choice keeps its badge | Stays | C1-08, C1-09 | |
| Feedback finished | Open | Locked | Stays | None | "You can continue." |
| Return before choosing | Locked: "Choose one person." | Cards open; nothing is replayed | Heading | None | Nothing |
| Return after choosing | Open at once | Locked, marked and revealed; the panel complete | Heading | The feedback plays again | Nothing |
| Replay | As before | During the introductions they start again and the outline follows them (once the cards are open they stay open; a choice then removes the outline); during the feedback the panel and the reveal stay complete and the lines are read out again | Stays | The lines again | |

- **CC-01** `test` The screen opens with the question and the four cards (picture, name, role), in the order Erica, Alex, Jamie, Ryan. While C1-01 to C1-06 play the cards cannot be chosen, by pointer or key, and Next is locked with "Listen, then choose." The card of the person being introduced (C1-02 to C1-05) is outlined; none is during C1-01 and C1-06.
- **CC-02** `test` When C1-06 ends the cards open, the subtitle is cleared, Next says "Choose one person." and screen-reader users are told. The introductions are heard once: coming back before choosing replays nothing.
- **CC-03** `test` One press chooses; the choice is saved at once ("0" to "3") and cannot be changed; it is not scored and is sent to the LMS only as part of the saved place (suspend_data), never as an interaction or a score. The chosen card is pressed (aria-pressed), carries the badge "Your choice" (hidden from screen readers, which hear ", your choice") and focus moves to Next. No card is marked wrong: every choice gets the same feedback.
- **CC-04** `test` The panel under the cards shows the feedback lines word for word, so no subtitle bar is shown for them: the first sentence of C1-07 as its head, the rest of C1-07, then C1-08 and C1-09, each when it is spoken. The panel fades in once; each later line is added to it and fades in on its own (the panel is never drawn again, so nothing flickers). From C1-08 Erica's card is outlined in teal with the badge "It was Erica" (teal with a magnifier, not the amber of "not correct": no choice is wrong) (", it was Erica" for screen readers). Next opens when C1-09 ends; on a later visit at once, with everything shown.
- **CC-05** `test` The cards are buttons in a group labelled by the question, reached with Tab and chosen with Enter or Space. A picture is hidden from screen readers (the name follows it).
- **CC-06** `test` At 1280×720, 1280×620, 1024×700 and 1024×768, and at 768×1024 and 820×1180, the page does not scroll before or after the choice (after it the pictures are shorter and the question loses its "Question" row). At 390×664 the question and all four cards fit before the choice; after it the question is out of sight (the panel answers it; it stays the heading for screen readers and takes focus on a return) and the cards become small chips, two by two, with the face, the name and the words "Your choice" or "It was Erica", so the four and the whole panel fit with no scrolling: the learner sees the reveal and the feedback together. From 1024 px the panel has two columns, C1-07 on the left and C1-08 and C1-09 on the right, each at a reading width. Nothing is wider than the screen at any size of the matrix.

### T08 Concept build (Chapter 2, the fraud triangle)

Design: proposal 2 on the Course Screens Board (row "T08 Concept build"), approved by Tao on 13 Nov 2026, for windows from 1220 px; proposal 3 (row T8C, approved by Tao on 23 Nov 2026) for everything smaller and for the marks, the lead line and the "Your answer" badge at every size. Proposal 3 exists because two rounds of independent review found the smaller layouts, which had never been drawn, failing. One soft frame: the triangle on the left with its three numbered names and its source line; on the right the three ideas as picture rows while the Narrator builds the triangle, then the question card with the same three pictures as the answers, then the feedback.

Three layouts by window width. From 1220 px: the names sit beside the sides of the triangle. 1000 to 1219 px (two columns start at 1000 px on this screen when the window is at most 800 px high, so a tablet on its side keeps the triangle beside the question; a taller window of 1000 to 1023 px is one column): the same two columns; each side carries its number in a small disc on the side itself, and the names are a legend in a row under the triangle, and an idea row shows its lead line without the key words; up to 1150 px also slimmer margins, tighter rows and answer names at 13 px. Under 1000 px (a phone, a tablet held upright): one column in reading order, and the drawing never changes place or size: the drawing with its numbered sides and the legend beside it, the source line, then one slot that holds the idea being spoken and later the question, its answers and the feedback, then the subtitle in its own place (docked by the course when that is below the fold, LY-18). The page may scroll. The answers are three across from 600 px and full-width rows on a phone. On a phone, and in any very short window, the drawing is small, an idea row shows its lead line without the key words (they are in the narration and the subtitle), and the question card has no "Question" row. In a very short window the screen is brought to the top of the window once per visit, as it opens (not again on Replay), so that the drawing, the idea and the subtitle fit under one another.

On-screen words drafted by DxT, not yet reviewed by Suntory: "Fraud" inside the triangle, "Based on Donald R. Cressey (1953)", "Question", "Your answer", the key words on each idea (taken from its line) and the lead line of each idea: "Something the person feels they can’t share" and "The story people tell themselves" are words from C2-02 and C2-04; "A chance to act without being checked" is DxT's own, because C2-03 has no such phrase (approved by Tao on 23 Nov). The source line does not call the triangle Cressey's: his 1953 study described the three conditions; the name and the drawing came later.

Decided after the review, different from the approved drawing: focus is not moved when the answers arrive (as on the vote); the answer the learner did not choose is outlined, not filled; the names beside the triangle carry the tick and the cross; the side that is taken away becomes small dots and its name is dimmed; once the answers are on the screen there is nothing to replay; in one column the last idea stays until the question. The page is moved for the learner only when the answers and the feedback arrive (and once at the start in a very short window), never while a line plays.

| State | Next | Controls | Focus | Narration | Announced |
|---|---|---|---|---|---|
| Opening, first visit | Locked: "Listen, then answer." | The pale track of the triangle and three empty places; nothing to press | Heading | C2-01 | Nothing |
| Side 1, 2, 3 | Locked | The side draws in, its name appears, its idea (picture, number, name, lead line, key words) arrives and is the current one | Stays | C2-02, C2-03, C2-04 | Nothing |
| All three | Locked | The triangle fills and reads "Fraud"; no idea is current | Stays | C2-05, first sentence | Nothing |
| One side away | Locked | From "Take one side away": the Pressure side is dotted, the fill and the word are gone. All back when the line ends | Stays | C2-05, second sentence | Nothing |
| Question | Locked | The ideas give way to the question card; the answers are not on the screen | Stays | C2-06 | Nothing |
| Ready to answer | Locked: "Choose a part of the triangle." | The three picture answers arrive and are open; the subtitle is cleared; Replay and Play are unavailable | Stays | None | "Choose a part of the triangle." |
| Just answered | Locked: "Listen to the feedback, then continue." | All three locked; the choice filled and marked, Opportunity marked as the answer (outlined if it was not chosen); the same marks on the sides and their names; feedback under the answers; no subtitle | Next | C2-07 or C2-08, then C2-09 | Verdict and C2-09 |
| Feedback finished | Open | Locked | Stays | None | "You can continue." |
| Return before answering | Locked: "Choose a part of the triangle." | Triangle complete, question and answers open; nothing is replayed | Heading | None | Nothing |
| Return after answering | Open at once | Locked and marked | Heading | The feedback plays again, no subtitle | Nothing |
| Return, left during the feedback | Locked until it has played again | Locked and marked | Heading | The feedback again | "You can continue." when it ends |

- **CB-01** `test` The screen opens with the track of the triangle and three empty places: no side, name, picture or idea can be seen, and nothing can be pressed. Next is locked with "Listen, then answer." (The lines of the build are there for a screen reader from the start: CB-11.)
- **CB-02** `test` Each of C2-02, C2-03 and C2-04 brings its side, its name and its idea together, in the order Pressure, Opportunity, Rationalisation, each with its own number and picture. Below 1220 px the side also carries that number on itself, arriving with the side. The idea of the line being spoken is marked as the current one. An idea has a lead line that says what it is, then its key words; the key words are words from its line.
- **CB-03** `test` With C2-05 the triangle fills and reads "Fraud". When "Take one side away" is spoken the Pressure side gives way to a row of small dots, its name is dimmed and the fill and the word go; when the line ends all are back. The side taken away is never Opportunity (it would give the answer away).
- **CB-04** `test` With C2-06 the ideas give way to the question card, whose words are the line's. Until the line ends the answers are not on the screen and cannot be reached or pressed.
- **CB-05** `test` When C2-06 ends the three answers arrive (a short fade, none with reduced motion): the same pictures, numbers and names, in the same order. Focus stays where it is (an answer cannot be changed, so a key press meant for another control must never answer), the subtitle is cleared, Next is locked with "Choose a part of the triangle." and screen-reader users are told. In one column the answers sit straight under the question, in the place the ideas had, and are brought into view with it.
- **CB-06** `test` One press answers. The answer is saved at once and cannot be changed; it is not scored and nothing about it goes to the LMS. Opportunity is always marked as the answer: a tick on its button, on its side's name, and its side in the correct colour. The learner's choice is the only button that is filled; a wrong choice has a cross on its button and on its side's name. Each mark has an icon and a colour, and on the buttons hidden words ("your answer", "correct answer", "not correct"), so a screen reader says "Rationalisation, your answer, not correct". The learner's choice also carries a badge that says "Your answer" for the eye (hidden from screen readers, which have the words already) (on the picture's corner; at the end of the row on a phone). Below 1220 px the number on each marked side becomes its tick or cross.
- **CB-07** `test` The feedback opens with the verdict ("That’s right." or "Not quite.", the words of C2-07 and C2-08) and C2-09 as its body, word for word. Under it a research figure may stand with its source ("Source: ACFE, " and the report's title in italics): on-screen text only, in no recorded line, and read to screen readers with the feedback. The Narrator says the verdict, then C2-09. No subtitle bar is shown for it, also on Replay. It is read out once, drawn once, and focus moves to Next.
- **CB-08** `test` Next opens when the Narrator has finished C2-09. On a later visit it is open at once. An answer saved before the feedback ended waits for the feedback again.
- **CB-09** `test` The question is heard once: coming back before answering shows the complete triangle with the question and the open answers and replays nothing. Saved data that is not an answer counts as no answer.
- **CB-10** `test` Replay while the triangle builds starts it again from the empty triangle. Once the answers are on the screen the build is over: there is nothing to replay (AU-07), and the triangle and the answers stay as they are.
- **CB-11** `test` A screen reader meets every word once. The five lines of the build are listed as text from the start; the triangle, the idea rows and the subtitle bar only repeat them and are hidden from screen readers, and so are the pictures. The question, each answer with its name and its mark, and the feedback are read as they are.
- **CB-12** `test` At 1280×720, 1280×620, 1366×640, 1024×700, 1024×620, 1024×768, 1151×720, 1200×720 and 1000×700 the page does not scroll in any state, the triangle does not move when the answers or the feedback arrive, and every name stays inside its box and at least 16 px clear of the other column. In one column (checked at 390×780, 390×664, 360×640, 320×568, 768×1024, 820×1180, 800×600 and 940×700): the order from the top is always the drawing, then the idea or the question with its answers and feedback, and the drawing never changes place or size from the first line to the feedback; the page is not moved while the triangle builds and the drawing stays in view; one idea is shown at a time; the subtitle is in view and covers neither the drawing nor the idea being spoken (from 360×640; at 320×568 it may dock over the idea's lower edge); no name is wider than its box and nothing is wider than the screen; when the answers arrive the question is still in view with them; after the answer the learner's choice stays in view and the feedback comes into view under it. On a tablet held upright the header and the footer do not move as the screen fills.
- **CB-13** `test` The question can be answered from the keyboard.
- **CB-14** `test` Motion: a side draws along the whole of its length, easing in and out; the fill, the word, the dotted side, an arriving idea and the answers fade; the ideas fade out under the question card as it fades in, without moving anything. With reduced motion every change is immediate.

## 6. Not built yet

Order for each (decided 12 Nov): a design board of every screen of the template at 1280 and 390 px with its main states, approved by Tao; then the state table and rules here (Plan); then code and tests. Open points already decided, to confirm on the board (details in the Style guide pages named):

- T09 (Hotspot, ClueCard): the hint points to the unfound clue nearest the top left (Hotspot wins over the old ClueCard wording); decoys do not count; the card's words go through the fixed live region.
- Lines without a voice (SpeechBubble): on a phone they appear in the subtitle place with the speaker's name; timed by their words.

- **T09** `todo` Clue hunt (Chapter 5). Waits for background BG-02.
- **T10** `todo` Case study (Chapter 6). Waits for the images of Alex, Jamie and Ryan (the names Suntory set on 24 Nov 2026; before that Ravi, Mai and Hafiz).
- **T12** `todo` Speak up and ending (Chapter 8, Final Takeaways, closing screen and Finish). Waits for Eric's answer on the ending. Decide with it: what course home shows when everything is done (today the hero has no button), and what a learner can do after Finish.
