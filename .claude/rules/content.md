---
paths:
  - "src/data/**"
  - "test/fixtures/**"
  - "docs/content/**"
---

# Course content

- The storyboard (v5.2), the VO script (v1.2) and Suntory's assessment are fixed. Words are copied from them, never written or "improved". If a screen needs text the sources don't have, ask; don't invent it.
- Read them in `docs/content/` (`storyboard-v5.2.md`, `vo-script-v1.2.md`, `assessment.md`): Markdown generated from the source files with tracked changes accepted. The .docx files in the parent folder stay the masters (`docs/sources.md`). When a source changes, run `node tools/content-docs.cjs`; never edit the pages by hand (a hook blocks it).
- Spoken lines: word for word from the VO script, with its VO ID (the ID is also the audio file name, `media/audio/<VO ID>.mp3`) and speaker. Check against `test/fixtures/vo-script-v1.2.json`.
- Assessment: Suntory's questions 1 to 10 word for word, against `test/fixtures/assessment-suntory.json` (11 to 15 are in reserve).
- On-screen-only text (titles, clue labels, vote statements, inbox emails, figures) comes from the storyboard.
- The fixtures are extracts of the source files: regenerate them from the .docx when a source changes; never edit them by hand (a hook blocks it).
- All wording lives in `src/data/`, never in templates or engine code.
- Screen ids are permanent: progress is saved by id, so never rename or reuse one once testers have started.
- Characters and suppliers are invented (storyboard names). Never a real Suntory employee, supplier or customer.
- After changing content, run the `content-checker` agent.
