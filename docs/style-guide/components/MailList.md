> Copied from the Style guide design system (version 1796272073-ceab) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# MailList

The narrow list of requests in the Chapter 3 inbox (T04), beside the MailPane. One row per request: sender, time, subject, and the result once decided.

## Markup
```html
<ul class="sf-maillist">
  <li><button type="button" class="sf-mailrow is-open" aria-current="true" disabled>
    <span class="sf-avatar" aria-hidden="true">C</span>
    <span class="sf-mailrow__from">Colleague · Purchasing</span>
    <span class="sf-mailrow__time">09:12</span>
    <span class="sf-mailrow__subject">Please confirm goods received today</span>
  </button></li>
</ul>
```

## States
- **Open** (`is-open`): the request shown in the pane. Strong edge (`sf-border-strong`). It does nothing when pressed, so it is `disabled` and carries `aria-current="true"`.
- **Not opened** (`is-unread`): subject at weight 800 and a dot (`sf-mailrow__dot`, `sf-fg-accent`) before the time; hidden words ", not opened yet".
- **Ready to open** (`is-next`): the one request that can be opened next. Accent edge (`sf-fg-accent`), `sf-shadow-md`, the dot pulses (`sf-pulse`, not with reduced motion); hidden words ", ready to open".
- **Decided**: the result badge under the subject ("You paused · Good call", "You approved · Let’s look at that again"). Pressing the row opens its feedback again.
- **Cannot be opened yet** (`disabled`): looks like any other row. Never faded.

## Rule: always a white fill
Every row is `sf-bg-surface` with full-strength words, whatever its state. On the page ground or a soft panel a clear or faded row cannot be seen (found twice on 12 Nov: the vote not chosen, the inbox rows).

## On a scene: the requests panel (v2.5.10)
A scene line can show the inbox's requests as one panel that is not a control (`<div class="t-mail">`, in the course's CSS): a small uppercase heading (`t-mail__head`, words from the chapter's opening sentence: "Three requests are waiting"), then one row per request (`t-mail__row`: avatar, sender, time, subject). White (`sf-bg-surface`), `sf-radius-lg`, `sf-shadow-md`.
- **Arriving** (Chapter 3 opening, at "Let’s see how you handle a busy morning"): desktop top right on the wall, at most 360px or 32% of the scene wide; upright tablet top left of the picture band, subject only; phone a single pill on the picture's bottom-left corner with the heading only.
- **Results** (Chapter 3 key screen): the subject and the learner's result badge on each row, as the inbox shows it; a request not decided has none. Desktop top right on the wall; tablet under the picture, one row each; phone under the lesson card.
- Screen readers: the scene is hidden from them, so its description says "On screen:" with the heading, each subject and its result.

Senders are invented names and roles. Never use a real Suntory employee name.

Behaviour: `spec/behaviour.md`, section T04 (IB-01 to IB-10).
