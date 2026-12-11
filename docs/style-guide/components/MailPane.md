> Copied from the Style guide design system (version 1797001100-e97d) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# MailPane

The reading pane of the Chapter 3 inbox, inside DeskInbox’s window: the open request, and after a decision its StampMark. The feedback is the NotePad beside it.

## Markup
```html
<div class="sf-mailpane">
  <article class="sf-mail" aria-labelledby="ib-m">
    <div class="sf-mail__head"><span class="sf-avatar" aria-hidden="true">C</span><span class="sf-mail__from">Colleague · Purchasing</span><span class="sf-mail__time">09:12</span></div>
    <h2 id="ib-m" class="sf-mail__subject" tabindex="-1">Please confirm goods received today</h2>
    <div class="sf-mail__body"><p>…</p></div>
    <div class="sf-mail__actions"><button class="sf-btn sf-btn--secondary" data-choice="a">Approve</button><button class="sf-btn sf-btn--secondary" data-choice="p">Pause and check</button></div>
  </article>
  <!-- the NotePad (the feedback) stands in its own column beside the pane -->
</div>
```

## Rules
- In DeskInbox the pane is the window’s middle column (the window carries the surface, radius and shadow).
- Subject = `sf-h2` (22px / 800). Text = `sf-body` (16px / 1.55), at most 60 characters wide; under 400px wide the sender line is 14px and the text 15px, so request B keeps its two buttons above the footer at 360 × 640 with the email's top in view. Email text is on-screen only (not voiced).
- **Approve** and **Pause and check**: secondary buttons at the standard size, side by side across the pane, equal weight: Pause is the expected answer to every request, so a stronger style would give it away.
- While the Narrator gives the instruction the two buttons are not on the screen (`is-waiting`: `display: none`, `aria-disabled`, out of the tab order), and the hint line sits right under the text. When they arrive (`is-arriving`, the `sf-fade-in` move) the line under them moves down to make room; with reduced motion both simply appear.
- After a decision the email stays as it was, its deciding words marked, with the stamp under it (StampMark). Request B shows its attachment (a 72 × 52 thumbnail, 56 × 40 under 400px, paperclip, "attached letter") and its forwarding note under the text.
- Before the first decision the NotePad says where the feedback will come: "Your feedback will appear here after each decision."
- Subtitles (the instruction only) sit over the note’s foot on a desktop, never over the email. No subtitle while the feedback is read: the note holds the words.
- Tablet and phone: the requests are tabs above the pane. Phone: Approve and Pause and check sit side by side (two equal columns), both in view above the footer from 360 × 640.

Behaviour: `spec/behaviour.md`, section T04 (IB-01 to IB-10).
