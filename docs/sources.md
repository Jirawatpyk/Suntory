# Sources

Where everything the course is built from lives. Paths starting `../` are in the parent folder (`Documents\Suntory`), outside this repository. When a source has several versions, the newest is current unless noted.

## Content (fixed)

| What | Current | Master | Read it in the repo |
| --- | --- | --- | --- |
| Storyboard: chapters, screens, on-screen text, interactions | v5.2 | `../E-learning_storyboard_v5.2_DxT.docx` | `docs/content/storyboard-v5.2.md` |
| VO script: every spoken line, VO ID, speaker | v1.2 (DxT's draft of Suntory's review of 24 Nov 2026, not signed off yet) | `../Suntory_eLearning_VO_Script_v1.2_DxT.docx` | `docs/content/vo-script-v1.2.md`; for tests `test/fixtures/vo-script-v1.2.json` |
| Assessment: questions 1 to 10 used, 11 to 15 in reserve | received 24 Nov 2026 | Suntory's file (not in this folder) | `docs/content/assessment.md`; for tests `test/fixtures/assessment-suntory.json` |

The pages in `docs/content/` are generated: `node tools/content-docs.cjs` reads the masters (tracked changes accepted) and the assessment fixture. Run it whenever a master changes and commit the result with the change; never edit the pages by hand (a hook blocks it). When a new version arrives, update `SOURCES` in that tool.
| Assessment question template | | `../Suntory_Assessment_Question_Template.docx` | |
| Proposal: scope, limits, learning objectives (contains prices: keep it out of git) | Oct 2026, Option 1 | `../DxT x Suntory - Fraud Prevention eLearning (Proposal).pdf` | `docs/scope.md` (summary, no prices) |

Older storyboards (`v2` to `v5.1`) and scripts (`v1`, `v1.1`) are history only. `../Backup/` and `../_to_delete/` are not sources.

Both the storyboard and the VO script carry tracked changes. To read any other .docx as text: `unzip -p <file> word/document.xml | node tools/docx-text.cjs`, which accepts them. Stripping the tags by hand would mix deleted words back in.

The fixtures are extracts too: regenerate them when a source changes, never edit them by hand.

## Look

| What | Where |
| --- | --- |
| Style guide (design system): colours, type, layout, every component and state, voice | https://claude.ai/code/artifact/b1038231-3322-40e5-94ff-39f7e5096b08 |
| Its written rules: README, tokens, icons, characters, every component | `docs/style-guide/` (update with `/sync-style-guide`) |
| Its CSS, as the course ships it | `src/css/tokens.css`, `src/css/components.css` (update with `/sync-style-guide`) |
| Local copy of its CSS, icons and fonts | `../Style-Guide/` (may be older than the design system: check the date) |
| Style frames and screenshots | `../Style-Frames/`, `../Screens/` |

## Media

| What | Masters | In the course |
| --- | --- | --- |
| Characters (cut-outs and masters) | `../Characters/` | `src/media/img/*-home.webp`, `*-phone.webp`, `erica-e0N.webp` (`erica_e0N_v1.png`); the Chapter 6 tellers' faces `ryan-face.webp`, `jamie-face.webp`, `alex-face.webp`, square crops of their second poses H-02, M-02, R-02 (`grok-image-1f0436dd…`, `ebea3752…`, `971facb4…`) |
| Backgrounds and scene pictures | `../Backgrounds/` | `src/media/img/bg-*.webp`, `ft-*`, `qp-*`; Chapter 6: `bg-warehouse.webp` (BG-07, `bg_warehouse_v1.jpg`), `br01.webp` (BR-01, the first frame of `BR-01v1.mp4`), `cs01.webp` to `cs03.webp` (`cs01_payroll_v1.jpg`, `cs02_kickbacks_v1.jpg`, `cs03_receipts_v1.jpg`); Chapter 7 (the user's Grok pictures, 5 Dec 2026): `bg-desk-morning.webp` (BG-08, the first frame of `BG-08.mp4`, so the still and its clip are one pose), `vs01.webp` to `vs05.webp` (`VS-01.jpg`, `VS-02-1.jpg`, `VS-03.jpg`, `VS-04.jpg`, `VS-05.jpg`, WebP quality 84; VS-05's receipt redrawn with grey lines by the user on 5 Dec 2026, with new segments: it had carried letters made up by the image model); Chapter 2 (the user's Grok pictures, 5 Dec 2026): `FT2-P.jpg`, `FT2-O.jpg`, `FT2-O-2.jpg` (the same with the keys gone) and `FT2-R.jpg`, in the course only as depth layers (below; prompts and choices in docs/pictures-ch2.md); Chapter 8 (the user's Grok pictures, 6 Dec 2026): `BG-09.jpg` (the corridor, `bg-corridor.webp`), `P8-01.jpg`, `P8-02.jpg` and `BG-03.jpg` (in the course only as depth layers, below; prompts in docs/pictures-ch8.md); Chapter 3 (DxT's Grok pictures, 5 Dec 2026): `P1 · the desk in three depths.jpg` (`c3desk.webp`, the chapter opening's picture too, and its depths, below) and `P2 · the attached letter.jpg` (`c3-letter.webp`, scaled to cover 288 × 208 and centred; prompts in docs/pictures-ch3.md); the Final Assessment (the user's Grok pictures, 6 Dec 2026): `QP-01.jpg` to `QP-10.jpg` (q3 `QP-03-2 .jpg`, q7 `QP-07-2.jpg`, q8 `QP-08-2.jpg`, q9 `QP-09-2.jpg`), in the course only as depth layers (below; prompts and choices in docs/pictures-final.md); the Final Takeaways (the user's Grok picture, 6 Dec 2026): `TK-01.jpg`, in the course only as depth layers (below); Chapter 4 (DxT, 7 Dec 2026): `p401.webp` (P4-01, `P4-01.jpg`, the office by day with three colleagues from behind; also the chapter opening); Chapter 1's opening (the user's Grok picture, 10 Dec 2026): `bg-team-work.webp` (BG-10 in docs/assets.md, `BG-01.jpg`, WebP quality 84; its segments `BG-01 segments.zip` are not used) |
| Clips | `../Backgrounds/BR-01v1.mp4` (Grok, 6 s); Chapter 7's opening (the user's Grok clip, 5 Dec 2026): `BG-08.mp4` (6 s). The statements' clips (`VS-01.mp4` to `VS-05.mp4`) were in the course from PR #56 until the statements went into depths (5 Dec 2026, VT-12); they stay with the masters | `src/media/video/br01-talk.webm`, `.mp4` (the whole 6 s at its own speed, silent; a 4.8 s speed-up was tried and turned down, 4 Dec 2026); `bg08-wake` (`.webm`: `ffmpeg -an -c:v libvpx-vp9 -b:v 0 -crf 34 -row-mt 1 -pix_fmt yuv420p`; `.mp4`: `ffmpeg -an -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -movflags +faststart`; the whole 6 s, silent) |
| Depth layers of a picture (Chapter 5, MO-16): DxT's Grok segments of the master | `../Backgrounds/segments/` (BG-02, `bg_clue-desk_v1.png`), `../Backgrounds/segments-office/` (the office, `bg_ap-desk_v3.png`), `../Backgrounds/cs01-segments/`, `cs02-segments/`, `cs03-segments/` (Chapter 6's case pictures; unzipped from `segments (1).zip`, `segments.zip`, `segments (2).zip`); `../Backgrounds/segments VS-01/` to `segments VS-05/` (Chapter 7's statements, unzipped from `segments VS-0N.zip`; VS-02's are of `VS-02-1.jpg`); `../Backgrounds/segments C1-E2/`, `segments C1-A/`, `segments C1-J/`, `segments C1-R/` (Chapter 1's working days, of `C1-E_v2.jpg`, `C1-A.jpg`, `C1-J.jpg`, `C1-R.jpg`: docs/pictures-ch1.md); `../Backgrounds/segments FT2-P/`, `segments FT2-O/`, `segments FT2-R/` (Chapter 2's sides, unzipped from `FT2-P.zip`, `FT2-O.zip`, `FT2-R.zip`; `segments FT2-R/speech-bubble.png` was cut from the master's white, 5 Dec 2026: docs/pictures-ch2.md); `../Backgrounds/segments P8-01/`, `segments P8-02/`, `segments BG-03/` (Chapter 8, unzipped from `P8-01.zip`, `P8-02.zip`, `BG-03.zip`: docs/pictures-ch8.md); Chapter 3's desk: the segments in `../Backgrounds/P1 · the desk in three depths.zip` (unzip it first); `../Backgrounds/segments QP-01/` to `segments QP-10/` (the Final Assessment, unzipped from `QP-0N.zip`, the second takes' from `QP-0N-2.zip`: docs/pictures-final.md); `../Backgrounds/segments TK-01/` (the Final Takeaways, unzipped from `TK-01 segments.zip`) | `src/media/img/bg02-*.webp`, `office-*.webp`, `cs0N-*.webp`, `vs0N-far.webp` and `vs0N-near.webp` (two depths only: the middle layer the tool writes is empty and not kept), `c1{e,a,j,r}-far`, `-near`, `-glow` and `-front.webp` (no front for Alex), `ft2-{p,o,r}-near` and `-glow.webp`, `ft2-p-far`, `ft2-r-far` and `ft2-o2-far.webp` (FT2-O's far is `FT2-O-2.jpg` as it is, WebP quality 86), `p801-*`, `p802-*` and `bg03-*.webp` (P8-01's `-there`, `-here` and `-soft` copies made after by `python tools/soft.py src/media/img`), built by `python tools/scene-layers.py tools/layers/<picture>.json` (which segment goes to which depth is in that file); Chapter 3's `c3desk-far`, `-mid` and `-near.webp` by `python -I tools/c3desk-layers.py <P1 jpg> <its segments> src/media/img` (P1 has no laptop segment: the near depth is what the far and middle pieces leave); the Final Assessment's `qp01` to `qp10-far`, `-near` and `-glow.webp` (two depths, no middle layer written), then `python tools/qp-pieces.py` for `qp02-bar.webp`, `qp09-l.webp` and `qp10-cell-0` to `-8.webp`; the Final Takeaways' `tk01-far`, `-near` and `-glow.webp` (two depths, `tools/layers/tk01.json`); Chapter 4: `../Backgrounds/segments P4-01/` (P4-01, from `segments P4-01.zip`), `tools/layers/p401.json`, with soft copies of far and mid for c4-meet's focus pull (`p401-far-soft`, `p401-mid-soft`; MO-21) |
| Feedback sounds | `../Audio/marimba_sfx_sequence.wav` (the user's recording) and `../Audio/ui-*.wav` (the four hits cut from it, `python tools/ui-cut.py`) | `src/js/sound-samples.js` (`node tools/ui-sounds.cjs`) |
| Music and ambience | `../Audio/` (the prepared copies: the music is used as is, `music-closing.mp3` made from `The_Steady_Path.mp3` (levelled to −28.4 LUFS, faded in, its end trimmed); `ambient-office.mp3` goes through `node tools/ambient.cjs <path>`, which takes its middle, blends its join and makes it 4 dB quieter) | `src/media/audio/` |
| Voice-over | masters in `../Audio` (MP3): the first batch 8 Dec 2026 in `2026-12-08_ENUK_Voices` (one folder per talent: C0-01, Chapters 1 and 2 and seven other lines); the second 9 Dec 2026 in `2026-12-09_VO_R1_C01-04` (one flat folder, the speaker as a suffix where it is not the Narrator, `C4-02_Erica.mp3`: Chapters 0 to 4, the first batch's lines unchanged); the full course 14 Dec 2026 in `2026-12-14_VO_FULL COURSE` (copied on 15 Dec from the project drive's `6 AV/5 LQA` folder; flat, as the second; C0-01 to C4-05 byte for byte the earlier batches', the six lines of the first batch's `OtherCharacters` too; `C9-04.mp3.mp3` renamed `C9-04.mp3` in the copy only); C5-06 recorded again, 17 Dec 2026, in `2026-12-17_VO_C5-06` (use this one, not the full course's); the course's copies are made with `node tools/vo.cjs <folder> <ID …>` | `src/media/audio/<VO ID>.mp3` (C0-01, C1-01 to C1-09, C2-01 to C2-09, C3-01 to C3-09, C4-01 to C4-05, C5-01 to C9-04: all 78 lines; `silence.mp3` primes the voice in the gate's press) |

## LMS

| What | Where |
| --- | --- |
| MySU technical test packages and checklist (passed on SCORM Cloud, 14 Oct 2026) | `../MySU-Test/`; summary in `docs/mysu.md` |

## Working documents (claude.ai)

Live documents people keep editing, so they are linked, not copied. Open them with the Artifact tool or the Claude Docs connector (a subagent may not be able to: the main session reads and passes on what it needs).

| Document | Use it for | Link |
| --- | --- | --- |
| Design canvas (new) | Approved design boards for each template and screen, one page each; `ui-reviewer` compares against them | https://claude.ai/artifact/RuHZNFAyKTpyGYWUyqEHBA |
| Character Bible & Prompt Pack | Making new character and background images: Grok masters, Lock block v2, prompts G1–G9b, background prompts BG-02 to BG-09, the scene size route | https://claude.ai/artifact/TsfUAZGjkzpNQj1TWesSc3 |
| Asset list (Sheet) | Every image, pose, background and audio file: name, size, where it is used, status; `/survey` checks what is missing against it | https://claude.ai/artifact/WX38kBhQSvrVCfBtWeW1ET |
| QA Checklist | The QA team's rounds, devices, window-size levels, severity scale and bug log (its per-screen lists are rewritten after `/survey`) | https://claude.ai/artifact/AM91Tt3ZwvNjZcQnPvyEZZ |

Reference only (earlier way of working, kept for history):

| Document | Holds | Link |
| --- | --- | --- |
| Suntory Course Screens Board (earlier canvas) | About 170 boards of the screens and templates as built and reviewed in November, with the states and window sizes of each | https://claude.ai/artifact/WiMCqwY3pFjW7rU77kvYc3 |
| Build Spec Index | Status of every document as of 25 Nov 2026 | https://claude.ai/artifact/86rE1LdnfjEwnqMAZBnVKo |
| Work plan | The earlier plan and estimate | https://claude.ai/artifact/S7PECaXrwb3o57FTuBDWwW |
| Course Shell & Screen Templates Plan | The earlier template plan | https://claude.ai/artifact/SSuNVvMEPy25ro3xwmVAGU |
