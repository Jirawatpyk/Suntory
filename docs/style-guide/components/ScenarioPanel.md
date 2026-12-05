> Copied from the Style guide design system (version 1796475672-7d76) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# ScenarioPanel

The left-hand panel of a question screen: business-area tags, the scenario in `sf-lead`, and an optional chat message. With a picture of the situation, the panel is the picture and the words sit in a white card over its foot.

## Use
- Soft panel (`sf-panel--soft`), 24px radius, optional wave at the bottom (`sf-wave`).
- Tags: business area first (Finance, Sales, Procurement, Production, Warehouse, Marketing, Treasury, P&C, IT, Supply Chain).
- Until Suntory's questions arrive, a placeholder question carries a third tag, "Sample question" (`sf-badge--muted`), so nobody takes it for final content.
- Money: "S$ 12,000" with a non-breaking space. Times as "10:42" (24-hour, everywhere on the screen).
- Message: `sf-message` with an initial avatar; the bubble's top-left corner is the tail (`sf-radius-xs`).
- An optional illustration sits at the bottom; it needs `role="img"` and an `aria-label` that states the point.

## Picture variant (`sf-panel--picture`, 13 Nov)
- The panel is a picture of the situation (`sf-panel__pic`), as tall as the screen allows. The words sit in a white card (`sf-panel__card`, 18px radius) over the foot of the picture; the picture fades into the panel behind the card, so no hard edge shows beside it.
- The tags sit on the picture, top left. They keep their own fills (white, or soft for "Sample question").
- The picture is decoration: `alt=""`. It never holds anything the learner needs to answer, and it must not hint at the answer.
- Pictures: square (1:1) Grok still lifes in the course style, no people, no text. Set `object-position` per picture so its subject stays in the part above the card.
- On the white card the message bubble takes the soft fill and no shadow (white on white would sink).
- Phone: the picture is a 136px strip and the card overlaps it by 44px.
- A question with no picture uses the plain panel above. Nothing else on the screen changes.
