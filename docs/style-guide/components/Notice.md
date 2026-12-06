> Copied from the Style guide design system (version 1796568407-2d47) by /sync-style-guide. Do not edit here: change the Style guide, then sync again.

# Notice

A one-line system message under the header: information (soft) or a problem (warning).

## Use
- `sf-notice` + `role="status"` for information; `sf-notice--warning` + `role="alert"` for problems. Icon + bold first phrase + one sentence of what to do; optional one action button.
- Standard messages (British English, no blame, no error codes):
  - Your progress couldn't be saved. Check your connection. We'll try again automatically. (No button: the course tries again every 10 seconds.)
  - This course isn't connected to the learning platform. Your progress and result won't be recorded. Close this window and open the course again from the learning platform. (The course was opened inside another page, or the platform refused to start the session.)
  - Sound didn't load. Subtitles are on so you can keep going.
  - This course works best in Chrome, Edge or Safari. (only if a browser check fails)
  - Your result has been sent. You can close this window. (after Finish, if the LMS doesn't close it)
- Information notices disappear after the next screen change; warnings stay until solved. One row only: a warning is never replaced by a lesser message (not connected > not saved > sound > review). Since v2.5.9 there is no "Welcome back" notice: the StartGate says where the place is, so a resumed screen opens without a notice row.
- Place: its own row of the stage, between the header and the screen, 12px under the header, centred, max 720px wide. It takes room (the screen below moves down; a scene gets smaller) and never lies over the header or the content. It is part of the stage, never fixed to the window.
