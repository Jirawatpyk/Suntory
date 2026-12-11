> Copied from the Style guide design system (version 1796981871-bbf9) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# MailList

The list of requests in the Chapter 3 inbox, inside DeskInbox’s window, beside the MailPane (270px on a desktop; three tabs on a tablet and a phone). One row per request: sender, time, subject, and the result once decided.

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
- **Ready to open** (`is-next`): the one request that can be opened next. Accent edge (`sf-fg-accent`), `sf-shadow-md`, the dot pulses (`sf-pulse`, not with reduced motion; the footer’s Pause holds it, MO-15); hidden words ", ready to open".
- **Decided**: the result badge under the subject ("You paused · Good call", "You approved · Let’s look at that again"). On a tab (tablet, phone) the badge is visually hidden and a small mark sits at the tab’s corner (check on `sf-correct-fg`, rotate-ccw on `sf-incorrect-fg`). Pressing the row opens its feedback again.
- **Cannot be opened yet** (`disabled`): looks like any other row. Never faded.

## Rule: always a white fill
Every row is `sf-bg-surface` with full-strength words, whatever its state. On the page ground or a soft panel a clear or faded row cannot be seen (found twice on 12 Nov: the vote not chosen, the inbox rows).

Senders are invented names and roles. Never use a real Suntory employee name.

Behaviour: `spec/behaviour.md`, section T04 (IB-01 to IB-10). Version 2.18.0: the requests panel on a scene (`t-mail`) is gone with Chapter 3’s old scenes; the key screen’s results are ApprovalClick’s now.
