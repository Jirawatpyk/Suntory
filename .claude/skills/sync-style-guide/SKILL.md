---
name: sync-style-guide
description: Copy the current Suntory Style guide CSS (tokens.css and components bundle.css) and fonts from the design system into src/css/, showing the differences first.
disable-model-invocation: true
---

Bring the course's copies of the Style guide up to date. The design system is https://claude.ai/code/artifact/b1038231-3322-40e5-94ff-39f7e5096b08 ("Suntory Fraud eLearning Style Guide").

1. Read from the design system with the Artifact tool (`action: "read"`, `paths`): `project/tokens.css`, `project/components/bundle.css`, and `project/README.md` (its build notes say what the course ships). Note the version the read reports.
2. Compare each with the copy here: `project/tokens.css` → `src/css/tokens.css`, `project/components/bundle.css` → `src/css/components.css`. Show the user a short summary of what changed (tokens added, removed or changed in value; classes added or removed). If nothing changed, say so and stop.
3. Check the effects before copying: classes or tokens that the course uses (`src/js/`, `src/css/course.css`, `src/index.html`) and the new version removes or renames; font paths in `tokens.css` that must still resolve to `src/css/fonts/`.
4. Ask the user to confirm. Then copy the files with a shell copy (`cp`), not with Edit or Write: a hook blocks direct edits to these two files on purpose.
5. If fonts or icons changed, copy the fonts into `src/css/fonts/` and rebuild `src/js/icons.js` with `python tools/gen-icons.py <icons folder>`.
6. Run `node test/states.cjs` and `node test/sweep.cjs` (or `npm test`) and report the result. Suggest `/review` for the screens most affected.
