# Asset list

Every picture, recording and sound the course uses, with its state and who supplies what is still missing. Brought up to date on 9 Dec 2026 from the course on `main` (0efc77b). The same list is the claude.ai Sheet "Suntory Asset List" (https://claude.ai/artifact/WX38kBhQSvrVCfBtWeW1ET), updated the same day; keep the two in step. Where the masters are kept: `docs/sources.md`. The picture prompts: `docs/pictures-*.md`.

## Summary

| Group | Total | Done | Still to come |
| --- | --- | --- | --- |
| Character images | 13 | 13 | – |
| Backgrounds | 8 | 8 | – |
| Scene pictures (chapter scenes, the triangle, the votes, the questions, the takeaways) | 32 | 32 | – |
| Other (logo, hotline and QR code, icons, font) | 4 | 2 | the logo and the hotline details, from Suntory |
| Voice-over lines | 78 (1,480 words) | 33 in the course | 45: 6 delivered and waiting for their chapters, 39 not recorded |
| Music and room tone | 4 | 4 | – |
| UI sounds | 4 | 4 | – |

**Still to come, and from whom:**

- **The recording:** voice-over C5-01 to C9-04 (45 lines).
  - Six of them (C5-02, C5-06, C5-08, C6-02, C6-07, C8-06) were delivered on 8 Dec and wait for their chapters.
  - Each batch goes into the course with `/vo-import`, then AU-11 and CA-09 by ear.
- **Suntory:** the logo (LG-01), the Speak Up hotline number and QR code (SU-01), and the help contact. Until then the course shows dashed placeholders.
- **The user:** Jamie's Chapter 1 picture (C1-J), remade with her card turned in, or kept as it is.
- **DxT, by hand:**
  - check each AI-made clip against the Character Bible (MO-07);
  - listen to the music and the feedback sounds (AU-24, AU-34);
  - name the masters of `erica-home`, `erica-hero` and `erica-phone` in `../Characters`.

**Made in code, so not in this list:**
- the fraud triangle's labels, the email and invoice text, the clue labels, the calendar's words, the timeline, the loss figures, the channel names, the "Confidential" stamp;
- three voices with no picture: colleague, manager, investigator.

**Dropped since 13 Nov:**
- **Erica:** E-03 (sad): the Chapter 8 ending is the empty desk.
- **Choice cards:** CC-01, as Chapter 1 became four picture panels.
- **Backgrounds:** BG-06 (your desk), replaced by P1; the pantry, as BG-08 is now your desk in the morning.
- **Pictures:** FT-01 to FT-03, replaced by FT2-P, FT2-O and FT2-R. The sample question pictures `qp-purchase` and `qp-login`, replaced by QP-01 to QP-10. The Chapter 7 statements' clips: stills only.

## Images

All in `src/media/img/` as WebP, clips in `src/media/video/`. A picture "in depths" is several layers (`-far`, `-mid`, `-near`, `-glow`) cut from its master (`tools/layers/*.json`).

| ID | Asset | Status | Used in | Course files |
| --- | --- | --- | --- | --- |
| E-00 | Erica: approved master | Done | Every Erica prompt; not shown | `../Characters/erica_master_v2.png` |
| E-01 | Erica: holding a folder, friendly smile | Done | Course home (still and clip), c1-who, c4-meet, c4-trust, Ch5 scene 2, Ch8 timeline, c8-controls | `erica-home.webp`, `erica-hero.webp`, clip `erica-home.webm` (master not named in `../Characters`) |
| E-02 | Erica: on the phone, worried | Done | Ch5 scene 3, c5-reflect, Ch8 timeline | `erica-phone.webp` (master not named) |
| E-04 | Erica: holding one sheet, routine smile | Done | Ch5 scene 1, c5-reflect, Ch8 timeline | `erica-e04.webp` |
| E-05 | Erica: small dismissive wave | Done | Ch5 scene 5, c5-reflect, Ch8 timeline | `erica-e05.webp` |
| E-06 | Erica: tired laugh | Done | Ch5 scene 6, c5-reflect | `erica-e06.webp` |
| E-07 | Erica: folders held to her chest | Done | c3-key | `erica-e07.webp` |
| R-01 | Alex (was Ravi): master | Done | Course home, Ch1 | `alex-home.webp` |
| M-01 | Jamie (was Mai): master | Done | Course home, Ch1 | `jamie-home.webp` |
| H-01 | Ryan (was Hafiz): master | Done | Course home, Ch1 | `ryan-home.webp` |
| R-02 | Alex: telling Case 3 | Done | c6-case-3 | `alex-face.webp` |
| M-02 | Jamie: telling Case 2 | Done | c6-case-2 | `jamie-face.webp` |
| H-02 | Ryan: telling Case 1 | Done | c6-case-1 | `ryan-face.webp` |
| BG-01 | Office: the accounts desk | Done | Ch5 scenes 1, 2, 3, 5 (in depths), c5-reflect, Ch8 timeline | `bg-ap-desk.webp`, `office-*.webp` |
| BG-02 | Erica's desk, close | Done | Ch5 opening, scenes 4 and 6, c5-reflect, the clue hunt, Ch8 timeline | `bg-clue-desk.webp`, `bg02-*.webp` |
| BG-03 | The same desk, empty | Done | c8-after | `bg03-*.webp` |
| BG-04 | Team area by the window | Done | z-closing (the Ch1 opening until 10 Dec 2026) | `bg-team-area.webp` |
| BG-05 | Small meeting room | Done | Ch2 opening | `bg-meeting-room.webp` |
| BG-07 | Warehouse, goods receiving | Done | Ch6 opening | `bg-warehouse.webp` |
| BG-08 | Your desk on an ordinary morning | Done | Ch7 opening, with its clip | `bg-desk-morning.webp`, clip `bg08-wake` |
| BG-09 | Corridor outside a meeting room | Done | Ch8 opening | `bg-corridor.webp` |
| BG-10 | The four colleagues at their desks, the left half empty wall | Done | Ch1 opening (board "Chapter openings", D5, 10 Dec 2026) | `bg-team-work.webp` (the user's picture, `BG-01.jpg` in `Backgrounds/`) |
| C1-E | Erica at her finance desk | Done | c1-who | `c1e-*.webp` |
| C1-A | Alex in a customer's shop | Done | c1-who | `c1a-*.webp` |
| C1-J | Jamie at the procurement table | Done; open point | c1-who | `c1j-*.webp`. Her blank lanyard card reads as a second badge at 768 and 1280 px (`docs/pictures-ch1.md`): the user decides |
| C1-R | Ryan at his payroll desk | Done | c1-who | `c1r-*.webp` |
| FT2-P | Fraud triangle: Pressure | Done | c2-triangle, c2-ask | `ft2-p-*.webp` |
| FT2-O | Fraud triangle: Opportunity (keys there and gone) | Done | c2-triangle, c2-ask | `ft2-o-*.webp`, `ft2-o2-far.webp` |
| FT2-R | Fraud triangle: Rationalisation | Done | c2-triangle, c2-ask | `ft2-r-*.webp` |
| P1 | Your desk on a busy morning | Done | Ch3 opening, c3-inbox, c3-key | `c3desk.webp`, `c3desk-*.webp` |
| P2 | The attached letter | Done | c3-inbox | `c3-letter.webp` |
| P4-01 | The office by day | Done | Ch4 opening, c4-meet, c4-trust | `p401*.webp` |
| BR-01 | Alex, Jamie and Ryan talking | Done | c6-bridge | `br01.webp`, clip `br01-talk` |
| CS-01 to CS-03 | The three case pictures | Done | c6-case-1 to c6-case-3 | `cs01*.webp` to `cs03*.webp` |
| VS-01 to VS-05 | The five vote pictures | Done | c7-vote-1 to c7-vote-5, c7-summary | `vs01*.webp` to `vs05*.webp` |
| P8-01 | Over your desk to Erica's | Done | c8-notice, c8-concern | `p801-*.webp` |
| P8-02 | The investigator's table | Done | c8-report | `p802-*.webp` |
| QP-01 to QP-10 | One picture per question | Done | a-q1 to a-q10 | `qp01-*.webp` to `qp10-*.webp` (`docs/pictures-final.md`) |
| TK-01 | The lit monitor with its approval screen | Done | t-takeaways | `tk01-*.webp` |
| LG-01 | Suntory logo | **Waiting: Suntory** | Start gate and course home header | Dashed placeholder `[Suntory logo]` (`src/js/chrome.js`) |
| SU-01 | Speak Up hotline number and QR code | **Waiting: Suntory** | c8-routes, the hotline's card | Dashed placeholders (`src/data/ch8.js`, `src/js/templates/routes.js`) |
| IC-01 | UI icons (52, Lucide, ISC) | Done | All screens | `src/js/icons.js` |
| FN-01 | Plus Jakarta Sans (OFL) | Done | All screens | `src/css/fonts/`. No Thai glyphs |

## Voice-over

78 lines, 1,480 words, VO script v1.2 (`docs/content/vo-script-v1.2.md`; not signed off yet, `docs/sources.md`). In the course as `src/media/audio/<ID>.mp3`, brought in by `node tools/vo.cjs` at −16 LUFS. A line with no file runs on a 140 wpm word clock.

| Lines | State |
| --- | --- |
| C0-01, C1-01 to C1-09, C2-01 to C2-09 (19) | In the course (8 Dec 2026) |
| C3-01 to C3-09, C4-01 to C4-05 (14) | In the course (9 Dec 2026; masters in `../Audio/2026-12-09_VO_R1_C01-04/`) |
| C5-02, C5-06, C5-08 (colleague, manager), C6-02 (Ryan), C6-07 (Alex), C8-06 (investigator) (6) | Recorded; masters in `../Audio/2026-12-08_ENUK_Voices/OtherCharacters/`, imported with their chapters |
| Every other line of C5 to C9 (39) | Not recorded |

The Sheet's "Voice-over" tab lists every line with its speaker, talent and word count.

## Music and sound

| ID | Asset | Status | Used in | File and level |
| --- | --- | --- | --- | --- |
| MU-01 | Music: calm | Done | Course home, chapters marked calm | `music-calm.mp3`, −28.4 LUFS, 158 s |
| MU-02 | Music: quiet tension | Done | Chapters 5 and 8 | `music-tension.mp3`, −28.3 LUFS, 144 s |
| MU-03 | Music: "The Steady Path" | Done | Final Takeaways, the closing screen | `music-closing.mp3`, −28.4 LUFS, 142.8 s |
| AM-01 | Office room tone | Done | Office screens of Chapters 3 to 5, the closing screen | `ambient-office.mp3` (`tools/ambient.cjs`), −41.1 LUFS, seamless |
| UI-01 to UI-04 | Correct, Incorrect, Clue found, Select | Done | Answers, the clue hunt | Recorded marimba in `src/js/sound-samples.js` (`tools/ui-sounds.cjs`), made in code as the fallback (`src/js/sound.js`) |

The music plays 10 dB under the voice (AU-20). Listening by ear is still to do: AU-24 for the music, AU-34 for the sounds.
