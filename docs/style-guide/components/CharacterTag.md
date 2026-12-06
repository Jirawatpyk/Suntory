> Copied from the Style guide design system (version 1796549606-29f1) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# CharacterTag

Name and area of work beside a character when they are introduced (Chapter 1) and when they lead a case (Chapter 6).

## Use
- `<div class="sf-nametag">` with `sf-nametag__name` and `sf-nametag__role`. Placed on the scene near the character's shoulder, never over the face (`sf-z-overlay`).
- Width follows the text, with a 128px minimum so short names (Alex) and long roles (Procurement) look like one set. Don't force equal widths: each tag belongs to its own character, not to a row.
- Appears with that character's introduction line (C1-02 to C1-05) and stays until the next character.
- Names and roles as in the storyboard: Erica (Finance), Alex (Sales), Jamie (Procurement), Ryan (Payroll). Roles are short area names; the full job titles are in the VO lines.
- On-screen only. Names wait for Suntory's confirmation before script lock.
- Phone: under the scene, after the subtitle. Because the scene is hidden from screen readers, the name and role are also in the scene's text alternative ("On screen: Erica, Finance.").
