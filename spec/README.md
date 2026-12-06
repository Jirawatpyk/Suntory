# Course specifications

Three documents, one question each. A rule lives in exactly one of them.

| Document | Answers | Where |
|---|---|---|
| Style guide | What does it look like? Colours, sizes, the six states of a control, layout. | The Style guide artifact (`Documents\Suntory\Style-Guide`) |
| `behaviour.md` | What does it do? What opens Next, what is saved, what a returning learner finds, where focus goes, what Replay does. | here |
| `technical.md` | What is said to the LMS, and when? | here |

## How a rule is written

`- **VT-03** `test` A vote cannot be changed.`

The ID never changes and is never reused. The word after it says how the rule is checked:

| Mark | Meaning |
|---|---|
| `test` | An automated test cites this ID. `node test/spec.cjs` fails if none does. |
| `eye` | Checked by looking (screenshots in the UX/UI review). No test can judge it. |
| `manual` | Needs a real device, browser, screen reader or LMS. Listed for the QA team. |
| `gap` | Should have a test and has none yet. A known hole, kept in view on purpose. |
| `todo` | The screen is not built yet. |

A test cites rules at the start of its name: `ok('[VT-03 VT-04] wrong vote: …')`.
`test/spec.cjs` checks both directions: every `test` rule is cited, and every cited ID exists. It prints the `gap`, `manual` and `todo` rules so they stay visible.

## What guards the rules

| Check | What it catches |
|---|---|
| `test/spec.cjs` | A `test` rule with no test, a test citing no rule or an unknown one, an ID used twice. Names in comments do not count. |
| `test/all.cjs` (`npm test`) | Runs every test file and fails if a named check never ran (a skipped branch, an empty loop, a file that stopped early), or if a test file is not in the run. |
| `unit/content.test.mjs` | A spoken line that differs from the signed VO script, is used twice, or has the wrong speaker. |
| `tests/sweep.spec.cjs` | Every screen at 1280 × 720 and 390 px, before and after its activity: heading and focus, page scroll, text cut off inside a box, a locked Next that does not say why, accessibility (axe). A new screen is covered the day it enters the course data. |
| `tests/states.spec.cjs` | Every control in every state: hover, cursor, focus mark, by the colour that is seen. |
| `tests/edge.spec.cjs` | Locks at real speed, Back, preferences kept, a recording that fails, what a return visit reads out. |
| Template files (`scene`, `morning` for Chapter 3, `question`, `result`, `vote`, `speakup` …), `run`, `shell`, and `tests/lms.spec.cjs` | The rules of each template, the shell and both SCORM versions. |

When a rule's check is new, break the code once on purpose and see the test fail. A check that cannot fail is not a check.

## Order of work for a new template (Plan → Implementation → Review and Verify)

1. Plan: add the template's section to `behaviour.md`: fill the state table first (every row, every column), then write the rules with new IDs. An empty cell is a decision not yet made.
2. Implementation: code and tests; each test name cites its rules. Add the template's screens and states to `tests/states.spec.cjs`.
3. Review and Verify: `npm test` (includes `test/spec.cjs`), the code review and the UX/UI review. `gap` rules are either closed or left with a reason.
