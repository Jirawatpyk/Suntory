> Copied from the Style guide design system (version 1796397858-6171) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# StepPrompt

The "Pause → Check → Ask" prompt: the expected behaviour, shown in the feedback for each Chapter 3 request.

## Use
- `<ol class="sf-prompt">` with three `<li>`: a fixed step word (`sf-prompt__word`: Pause, Check, Ask) and, for Check and Ask, the request's own action (`sf-prompt__text`). The VO says "Pause." on its own, so the Pause step has the word only.
- The action text is spoken in the Narrator's feedback (C3-05, C3-06, C3-07), so copy it from the VO script word for word, one sentence per step; whatever follows the "Ask" sentence stays with it (request A ends "Then confirm.", shown in the Ask step). All three lines have an "Ask" sentence since VO script v1.1 (10 Nov): request A (C3-05) "Ask the warehouse if anything doesn’t match.", request B (C3-06) "Ask Finance before any change goes through.", request C (C3-07) "Ask Procurement or Compliance before anything moves forward."
- Inside the ink FeedbackPanel the steps switch to the on-inverse colours on their own; on a light ground they sit on `sf-bg-soft`.
- The arrows are CSS (decorative); screen readers hear an ordered list labelled "What to do".
- Mobile: the steps stack, with downward arrows.

## Layout notes (v2.5.10)
- A Pause step may have words of its own, where the line gives them (request C, C3-07: "Pause the decision.", "Follow the policy.", "Seek guidance from Procurement or Compliance."). Then the three steps share the width equally, and each step's words sit under its word.
- Where the feedback is narrow (a tablet, a phone: the panel under 520px) each step is one line, its word then its words, with no arrows.
- In a window under 720px high the steps sit closer (`sf-space-4` apart).

## Layout notes (v1.3.1)
- Desktop: the Pause step is as narrow as its word; Check and Ask share the rest equally (`auto 1fr 1fr`). The word "Pause" is centred in its box.
- The principles under the prompt: the label "Principles:" on its own line, then one principle per line, no dots or bullets between them.
