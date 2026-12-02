> Copied from the Style guide design system (version 1796212372-9b7a) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ChapterIntro

The title card that opens every chapter: big number, "Chapter N of 8", title, one sentence about the chapter, duration, and a picture of where the chapter takes place.

## Use
- Fills `sf-main` as one card. With a picture: the picture fills the whole card at its own wide ratio (anchored right), and the text sits on the left on the card's soft colour, which is solid to 40% of the width and fades out by 72%, so the words are always on a plain ground. The text keeps to the left 54%. No wave on a card with a picture. Without a picture: the plain soft card with the wave. The text is centred vertically.
- People on the picture only where the chapter is about them. A group made in one generated image (Chapter 2: the four colleagues of Chapter 1 seated together in a meeting room, the good people the chapter asks about, all in the right half of the frame) is part of the background. One character added on top (Chapter 4, Erica) goes only close to the camera, cut by the card at the hips: about 158% of the card's height, 14% from the right edge, no drop shadow. With no feet in view nothing has to stand on the picture's floor. Never a full figure: pasted over a room with different light it looks as if it floats, with or without a contact shadow (tried 11 and 13 Nov). The words must stay clear of the figure. For a full figure in a room, generate one image with the character in it (Character Bible, template T3).
- The intro has no narration. Next is available at once and the footer status reads "Select Next to begin."; Replay and Play are disabled (see IconButton).
- Number is decorative (`aria-hidden`); the eyebrow and `<h1>` carry the meaning. Title = the storyboard chapter title, exactly.
- One sentence (two short ones at most, about 20 words) saying what the learner will do or see in the chapter; on-screen only, never voiced, and it must not give away the story (Chapter 4: "Get to know the colleague everyone trusts."). Duration from the seat-time estimate.
- Picture: the chapter's own background (the Backgrounds prompts in the Character Bible) with its main furniture in the right half, since the left is under the text. The picture is decorative (`aria-hidden`). It is the first sight of the place the chapter plays in, so use the same background as the chapter's first scene.
- Chapter 8 uses the light card too; the dark register starts at the reveal, not at the intro.
- Mobile: the picture becomes a band above the card (about 150px high) and the text card below is plain; the number sits above the title at 72px.
