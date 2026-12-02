> Copied from the Style guide design system (version 1796184693-87ff) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# FactCallout

A research figure on screen, always with its source.

## Use
- For the facts the storyboard cites: ACFE *Occupational Fraud 2026: A Report to the Nations* (Chapters 1, 2, 5 and 8) and Cressey (1953) (Chapter 2).
- `sf-fact__figure`: the number exactly as the source gives it (43%, 12 months, US$104,000). Leave it out (`sf-fact--plain`) for a finding without a number.
- `sf-fact__text`: what the number means, in one sentence. Never stronger than the source ("more than half", not "most"; "usually", not "always").
- `sf-fact__source`: always present. "Source: ACFE, *Occupational Fraud 2026: A Report to the Nations*" or "Source: Donald R. Cressey, *Other People's Money* (1953)", with the title in `<cite>`.
- If the Narrator says the same fact, the on-screen sentence must match the VO line word for word; otherwise it is on-screen only. One callout per screen.
- Money from ACFE stays in US$ (the course uses S$ everywhere else).
