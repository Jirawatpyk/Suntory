> Copied from the Style guide design system (version 1796573903-7334) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# Icons

The line icons the course uses, from **Lucide** (`lucide-static` 0.460.0, ISC licence). 24 × 24 grid, `stroke="currentColor"`, round caps and joins. Stroke 2.2 (Lucide's default 2 is a touch thin next to Plus Jakarta Sans 700–800); check and x 2.6; search 2.4.

- **Inline them** as `<svg class="sf-icon" aria-hidden="true">…</svg>` so they take the text colour (`currentColor`). In an `<img>` (as in this asset view) they render black, so don't use them that way in the course.
- Sizes: `sf-icon` 20px (icon buttons), `sf-icon--btn` 18px (inside text buttons), `sf-icon--sm` 16px (small marks).
- Ink: whatever colour the surrounding text is (`sf-fg-default`, `sf-fg-on-inverse`, `sf-marker-fg` on a hotspot).
- Where each is used (Lucide name → role): arrow-right Next · arrow-left Back · menu Menu · circle-help Help · rotate-ccw Replay · pause Pause · play Play (paused, or narration finished) · volume-2 Sound on · volume-x Muted · captions Subtitles · check Correct / found · x Not quite / close · lock Locked chapter · search Clue · lightbulb Hint · info Information notice · triangle-alert Warning notice · clock Duration · user Character · users Colleagues · phone Hotline · chevron-right Open or close a disclosure row (Review answers) · log-out Leave course (header of course home, the questions, the result and the review) · qr-code The Speak Up hotline’s QR code, while it is a placeholder (SpeakUpRoutes) · shield-check Speaking up protects everyone (SpeakUpRoutes); a check between two people (DutySplit) · store Setting up suppliers (DutySplit) · stamp Follow the required approval process · file-text Keep records accurate · handshake Disclose conflicts of interest · eye An independent check (ControlChain) · mail A request, the inbox (ControlChain, DeskInbox) · hand Pause · message-circle Ask (NotePad’s StepTrack; search is Check) · paperclip An attachment (MailPane) · square-pen Where the feedback will come (NotePad) · mouse-pointer-2 The pointer on the approval card (ApprovalClick; TakeawayCard's last card) · the ten business areas of the Final Assessment (AreaRail, AssessmentIntro, AreaStrip, ClosingCard): calculator Finance · landmark Treasury · warehouse Warehouse · megaphone Marketing · handshake Procurement · laptop IT · factory Production · users People and Culture · briefcase Sales · truck Supply Chain · triangle Chapter 2's Fraud Triangle (TakeawayCard) · badge-check Course complete (ClosingCard, CompleteCard) · list-checks the checks (TakeawayCard) · lock and rotate-ccw The assessment's two rules (AssessmentIntro).
- New icons: take them from Lucide 0.460.0 (same grid and stroke), set stroke 2.2, and add them here and to `Style-Guide/icons` (the course's `tools/gen-icons.py` builds `icons.js` from that folder; it keeps only the drawing, so a metadata block a tool adds to a file is dropped). Don't mix in another icon set.

## Licence

Ship `LICENSE-lucide.txt` (the text below) in the SCORM package next to the icons: that file is what the ISC licence needs. The comment at the top of the SVG files here is a reminder only (the asset view may show them without it), and inline copies in the HTML don't need it.

```
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```
