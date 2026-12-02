> Copied from the Style guide design system (version 1796184693-87ff) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ReviewAnswers

The screen behind "Review answers" on the ResultCard: all 10 questions, the learner's answer, the expected answer and the feedback.

## Use
- `<ol class="sf-review">`, one `<details class="sf-review__item">` per question in the order they were asked. Native details/summary: keyboard and screen readers work without script.
- Summary row: "Question N · <business area>", the question text, a status badge (Correct / Not quite, word + colour) and a chevron.
- Body: "Your answer:", "Correct answer:" (only when the learner's answer was not the expected one), then the same FeedbackPanel the learner saw.
- Motion: opening a question turns the chevron and fades the answers in (`sf-dur-base`, opacity and a 4px slide); closing is instant. No height animation. Under reduced motion both are instant.
- Wrong answers start open; correct ones start closed. A line above the list sums it up ("7 of 10 correct. Open a question to see the answers and why."). Back to your result (secondary) is under the list, and also above it when there are more than three questions, so nobody has to scroll to the end to leave. The result itself doesn't change here.
- All text comes from the course data (Suntory's 10 questions, due 16 Nov). The bracketed items are placeholders.

Hover (v1.3.2): a question row fills with `sf-bg-soft` under the pointer, since it opens and closes.
