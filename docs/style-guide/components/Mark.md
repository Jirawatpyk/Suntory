> Copied from the Style guide design system (version 1796361441-3303) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# Mark

The tick or the cross in a small solid disc: the one sign for "correct" and "not correct" that a template adds beside an answer or a name.

## Use
- Made by one function, `SF.mark('correct' | 'incorrect', words)`: `<span class="sf-mark sf-mark--correct" aria-hidden="true">` with the icon, followed by the meaning in hidden words (", your answer", ", correct answer", ", not correct"). A template never writes the markup by hand.
- 22px by default; 24px beside a side name of the FraudTriangle. Colours: `sf-correct-fg` or `sf-incorrect-fg` under a white sign. Colour is never the only signal: the sign and the words carry it.
- Used by VoteToggle after a vote (24px), PictureOptions, and the sides and names of the FraudTriangle. AnswerOption shows the same disc in its key.
- Not the Mark: the head of a FeedbackPanel keeps its light disc, because it stands on the dark panel; the RecapList's small tick and cross say "Acceptable" and "Not acceptable" about a statement, not "correct" about the learner.
