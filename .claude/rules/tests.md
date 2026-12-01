---
paths:
  - "test/**"
---

# Tests

- Tests run in Playwright (Chromium by default; `BROWSER=webkit` or `firefox`). `npm test` runs `test/all.cjs`, which runs every file in its `order` list and fails if a named check never ran. A new test file must be added to that list.
- Current mechanics, until the project survey decides otherwise: `test/spec.cjs` ties tests to the rule IDs in `spec/`; a test name starts with the IDs it checks, such as `ok('[VT-03] …')`.
- Write a check so it can fail: break the code once and see it fail before trusting it.
- Never weaken or delete a failing check to make the suite pass; report it.
