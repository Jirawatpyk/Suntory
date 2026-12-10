> Copied from the Style guide design system (version 1796864986-ef93) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# IdeaRow

A short idea as a row: a picture, a number, a name, a lead line that says what it is, and a few key words. Used for the three sides of the fraud triangle (Chapter 2), one row arriving with each of the Narrator's lines.

## Use
- `<ol class="sf-ideas">`, one `<li class="sf-idea">` per idea: `sf-idea__pic` (a picture, decoration, `aria-hidden`), then `sf-idea__words` with a `sf-concept__num`, a `sf-concept__title`, a `sf-idea__lead` and a `sf-concept__text`.
- The key words are words from the spoken line, joined with " · ". Keep them to one or two lines.
- A place not yet reached has `is-waiting`: an empty dashed box of the same size, so nothing moves when the idea arrives. Set `aria-hidden="true"` on it until then.
- The idea being spoken has `is-current` (a shadow). `is-arriving` fades its content in.
- White fill on a soft ground (never soft on soft).
- Where the column is short (below 1220 px wide, and on phones) the row shows the lead line only: the key words are in the narration and the subtitle.
- One column: only the row with `is-shown` is on the screen (one idea at a time).
- Pictures: objects only, no people, same light and palette as the course (Character Bible, FT-01 to FT-03).
