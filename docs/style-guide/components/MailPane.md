> Copied from the Style guide design system (version 1796469107-da0e) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# MailPane

The reading pane of the Chapter 3 inbox (T04): one white sheet that shows the open request, and after a decision its result and the feedback.

## Markup
```html
<div class="sf-mailpane">
  <article class="sf-mail" aria-labelledby="ib-m">
    <div class="sf-mail__head"><span class="sf-avatar" aria-hidden="true">C</span><span class="sf-mail__from">Colleague · Purchasing</span><span class="sf-mail__time">09:12</span></div>
    <h2 id="ib-m" class="sf-mail__subject" tabindex="-1">Please confirm goods received today</h2>
    <div class="sf-mail__body"><p>…</p></div>
    <div class="sf-mail__actions"><button class="sf-btn sf-btn--secondary" data-choice="a">Approve</button><button class="sf-btn sf-btn--secondary" data-choice="p">Pause and check</button></div>
  </article>
  <!-- then the hint, or the FeedbackPanel (guide variant), then the place for the subtitle -->
</div>
```

## Rules
- Surface `sf-bg-surface`, radius `sf-radius-xl`, `sf-shadow-lg`. It stands on the page ground: no frame around the list and the pane.
- Subject = `sf-h2` (22px / 800). Text = `sf-body` (16px / 1.55), at most 60 characters wide. Email text is on-screen only (not voiced).
- **Approve** and **Pause and check**: secondary buttons at the standard size, side by side across the pane (stacked on a phone), equal weight: Pause is the expected answer to every request, so a stronger style would give it away.
- While the Narrator gives the instruction the two buttons are not on the screen (`is-waiting`: `display: none`, `aria-disabled`, out of the tab order), and the hint line sits right under the text. When they arrive (`is-arriving`, the `sf-fade-in` move) the line under them moves down to make room; with reduced motion both simply appear.
- After a decision (`sf-mail--done`): the heading shrinks to `sf-h3` with the result badge beside it and a hairline under it; the FeedbackPanel (guide variant) follows.
- Before the first decision a quiet line under the buttons says where the feedback will come: "Your feedback will appear here after each decision."
- Subtitles (the instruction only) sit at the bottom of the pane. No subtitle while the feedback is read: the panel holds the words.
- Once decided, the words of the email that decide it stay over the feedback (`<blockquote class="t-quote">`, a 3px `sf-border-subtle` rule at the left, `sf-fg-muted` 15px / 1.5), the deciding phrase marked (`mark`, `sf-bg-highlight-soft` with `sf-fg-on-highlight`, `sf-radius-xs`). The words are the email's own, cut with "…", never changed (v2.5.10).
- Phone: the open request's row is not shown, the pane takes its place; Approve and Pause and check sit side by side (two equal columns), both in view above the footer from 360 × 640 (v2.5.10).
- Phone: one column; the pane sits under its request in the list, 16px padding, subject at `sf-h3`.

Behaviour: `spec/behaviour.md`, section T04 (IB-01 to IB-10).
