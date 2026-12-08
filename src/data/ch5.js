/* Chapter 5 · Red Flags. Lines: VO script v1.2 (C5-01 to C5-13), word for word. Six everyday moments at Erica's desk, each with one warning
   sign, then the reflection; the clue hunt (T09) and its debrief follow (c5-hunt). Board "Chapter 5", approved 4 Dec 2026 (all six defaults).
   Pictures: the office (BG-01, as Chapter 4) and Erica's desk (BG-02), each in three depths made from DxT's segments (tools/scene-layers.py,
   tools/layers/*.json; MO-16); the office's clouds drift without end (MO-17). Erica: E-01 and the phone pose (Chapter 4), E-04 to E-06 (DxT,
   4 Dec 2026; faces to be confirmed, MO-07). The picture darkens a step each moment (SC-12). Every on-screen word that is not a VO line is a DxT
   draft: the moment marker, the supplier record, the calendar.
   Scenes 1 to 3 are one room, one moment after another: Erica stands where she stood (her feet at 51.4% of the picture, and at the same
   place in the upright and phone cuts), so only her pose, the marker and the grade change as one dissolves into the next (MO-19). To cut a screen's parallax, leave out its layers: the picture is then flat and still, with the band of light
   of other scenes, and an office scene loses its drifting clouds with them (the words on surfaces stay, on the flat picture). */
(function () {
  var OFFICE = 'media/img/bg-ap-desk.webp', DESK = 'media/img/bg-clue-desk.webp';
  var E01 = 'media/img/erica-home.webp', E02 = 'media/img/erica-phone.webp';
  var E04 = 'media/img/erica-e04.webp', E05 = 'media/img/erica-e05.webp', E06 = 'media/img/erica-e06.webp';
  var CUT = { phone: '3 / 2', upright: '1 / 1' };
  var OFFICE_SIZE = [2464, 1108], DESK_SIZE = [2128, 912];
  var OFFICE_LAYERS = { far: 'media/img/office-far.webp', mid: 'media/img/office-mid.webp', near: 'media/img/office-near.webp',
    clouds: { img: 'media/img/office-clouds.webp', front: 'media/img/office-far-front.webp', span: 26 } };   // the window is the left 26% of the picture
  var DESK_LAYERS = { far: 'media/img/bg02-far.webp', mid: 'media/img/bg02-mid.webp', near: 'media/img/bg02-near.webp' };
  function moment(n) { return { n: n, of: 6, label: 'Moment ' + n + ' of 6' }; }
  /* the wall calendar of BG-02 (its printed grid: the header band, then five weeks) */
  var CALENDAR = { kind: 'calendar', layer: 'mid', w: 420, h: 400, quad: [[63, 142], [467, 183], [467, 478], [65, 498]],
    month: 'December 2026', days: ['M', 'T', 'W', 'T', 'F', 'S', 'S'], first: 1, count: 31,
    cols: [0, 51, 112, 174, 239, 301, 364, 420], rows: [38, 129, 220, 309, 400, 470], note: { text: 'Leave left: 20 days', col: 4, row: 4 },
    said: 'The wall calendar for December 2026, with a note in pen: Leave left: 20 days.' };
  COURSE.built[5] = [
    { id: 'c5-scene-1', ambient: 'office', template: 'scene', title: 'Moment 1', bg: OFFICE, size: OFFICE_SIZE, layers: OFFICE_LAYERS, cut: CUT, moment: moment(1),
      cast: [{ img: E04, left: 46, bottom: 2, height: 88, shadow: { left: 44, width: 16 }, cut: { upright: 55 } }],
      alt: 'Erica at her desk, holding an invoice.',
      vo: [{ id: 'C5-01', speaker: 'Erica', text: 'This one’s from Kestrel Supplies. I’ll process it personally.', bubble: { left: 59, top: 10, side: 'left', upright: { left: 66, top: 12 } } }] },
    { id: 'c5-scene-2', ambient: 'office', template: 'scene', title: 'Moment 2', bg: OFFICE, size: OFFICE_SIZE, layers: OFFICE_LAYERS, cut: CUT, moment: moment(2), grade: 1,
      cast: [{ img: E01, left: 45.8, bottom: 2, height: 88, shadow: { left: 44, width: 16 }, cut: { upright: 52.8, phone: 48.5 } }],
      alt: 'Erica beside her desk, a folder in her hand.',
      vo: [
        { id: 'C5-02', speaker: 'Colleague', text: 'Kestrel again? That’s the third invoice this month.', bubble: { left: 74, top: 3, upright: { left: 66, top: 3 } } },
        { id: 'C5-03', speaker: 'Erica', text: 'They’re very reliable.', bubble: { left: 59, top: 12, side: 'left', upright: { left: 66, top: 12 } } }] },
    { id: 'c5-scene-3', ambient: 'office', template: 'scene', title: 'Moment 3', bg: OFFICE, size: OFFICE_SIZE, layers: OFFICE_LAYERS, cut: CUT, moment: moment(3), grade: 2,
      cast: [{ img: E02, left: 45.8, bottom: 2, height: 88, shadow: { left: 44, width: 16 }, cut: { upright: 55.7, phone: 50.5 } }],
      alt: 'Erica on her mobile phone, one hand on her hip.',
      vo: [{ id: 'C5-04', speaker: 'Erica', text: 'Kestrel need paying today, or they’ll stop work. I’ll release it now.', bubble: { left: 59, top: 9, side: 'left', upright: { left: 66, top: 12 } } }] },
    { id: 'c5-scene-4', ambient: 'office', template: 'scene', title: 'Moment 4', bg: DESK, size: DESK_SIZE, layers: DESK_LAYERS, cut: CUT, moment: moment(4), grade: 3,
      zoom: { x: 56.5, y: 38, s: 1.9, phone: { x: 57, y: 30, s: 2.2 } },   // close on Erica's screen
      surfaces: [{ kind: 'record', layer: 'near', w: 520, h: 310, quad: [[962, 207], [1478, 196], [1470, 512], [948, 500]],
        title: 'Supplier record', name: 'Kestrel Supplies',
        rows: [{ label: 'Bank account', value: '•••• 4417', mark: 'old' }, { label: 'New account', value: '•••• 9032', mark: 'new' },
          { label: 'Changed by', value: 'Erica' }, { label: 'Verified by', value: '—', mark: 'none' }],
        said: 'Erica’s screen shows the supplier record for Kestrel Supplies. Bank account ending 4417, crossed out. New account ending 9032. Changed by Erica. Verified by: nobody.' }],
      alt: 'Close on Erica’s screen: the supplier record for Kestrel Supplies, with a new bank account.',
      vo: [{ id: 'C5-05', speaker: 'Narrator', text: 'A new bank account for Kestrel. Erica updates it herself.' }] },
    { id: 'c5-scene-5', ambient: 'office', template: 'scene', title: 'Moment 5', bg: OFFICE, size: OFFICE_SIZE, layers: OFFICE_LAYERS, cut: CUT, moment: moment(5), grade: 4,
      cast: [{ img: E05, left: 46, bottom: 2, height: 88, shadow: { left: 44, width: 16 }, cut: { upright: 55 } }],
      alt: 'Erica waves a single quotation, smiling.',
      vo: [
        { id: 'C5-06', speaker: 'Colleague', text: 'Did we get other quotes for this one?', bubble: { left: 74, top: 3, upright: { left: 66, top: 3 } } },
        { id: 'C5-07', speaker: 'Erica', text: 'No need. Kestrel always gives us the best price.', bubble: { left: 58, top: 12, side: 'left', upright: { left: 64, top: 14 } } }] },
    { id: 'c5-scene-6', ambient: 'office', template: 'scene', title: 'Moment 6', bg: DESK, crop: '0% 50%', size: DESK_SIZE, layers: DESK_LAYERS, cut: CUT, moment: moment(6), grade: 5,
      surfaces: [CALENDAR],
      cast: [{ img: E06, left: 36, bottom: -80, height: 172, cut: { upright: 78 } }],   // nearer: from the waist up; on an upright tablet at the right, clear of the calendar's note
      alt: 'Erica at her desk beside the wall calendar, laughing tiredly.',
      vo: [
        { id: 'C5-08', speaker: 'Manager', text: 'Erica, you’ve still got twenty days of leave. Take a break.', bubble: { left: 72, top: 3, upright: { left: 4, top: 66 } } },
        { id: 'C5-09', speaker: 'Erica', text: 'Maybe next month. There’s too much to do.', bubble: { left: 57, top: 10, side: 'left', upright: { left: 4, top: 66 } } }] },
    { id: 'c5-reflect', ambient: 'office', template: 'reflect', title: 'Each moment looked normal', bg: DESK, crop: '0% 50%', size: DESK_SIZE, layers: DESK_LAYERS, surfaces: [CALENDAR], grade: 6,
      alt: 'The six moments side by side over Erica’s desk, joined by a line.',
      frames: [{ bg: OFFICE, who: E04, pos: '78% 60%' }, { bg: OFFICE, who: E01, pos: '72% 55%' }, { bg: OFFICE, who: E02, pos: '75% 55%' },
        { bg: DESK, screen: true, pos: '56% 38%' }, { bg: OFFICE, who: E05, pos: '78% 60%' }, { bg: DESK, who: E06, pos: '12% 30%' }],
      vo: [{ id: 'C5-10', speaker: 'Narrator', text: 'Each moment, on its own, looked normal. Together, they’re worth a closer look.' }],
      lesson: 'Together, they’re worth a closer look.' },
    /* The clue hunt (T09): Erica's desk, still and flat (no layers: the markers sit on the picture as it is), its words on its surfaces.
       Six clues, one for each moment's warning sign, in the order the moments showed them; four decoys (board D1, D2). The cards say only
       what the learner saw: Erica's scheme is revealed in Chapter 8 (user, 4 Dec 2026). Every on-screen word here is a DxT draft except
       the clue labels and principles (storyboard v5.2) and the question (storyboard v5.2, VO script v1.2). */
    { id: 'c5-hunt', ambient: 'office', template: 'hunt', title: 'Find the clues', bg: DESK, size: DESK_SIZE, unlockNext: 'answered', wait: 'Find the six clues, then answer.',
      alt: 'Erica’s desk: her screen with her inbox, sticky notes, a letter tray, a desk phone, a mug, a notebook and the wall calendar.',
      surfaces: [CALENDAR,
        { kind: 'mail', w: 520, h: 310, quad: [[962, 207], [1478, 196], [1470, 512], [948, 500]], title: 'Inbox · Erica',
          rows: [{ from: 'Kestrel Supplies', time: '09:12', subject: 'New bank details, from today' }, { from: 'Kestrel Supplies', time: 'Yesterday', subject: 'Invoice KS-1043, 3rd this month' },
            { from: 'Facilities', time: 'Mon', subject: 'Lift maintenance on Friday' }],
          said: 'Erica’s inbox on her screen: Kestrel Supplies, 09:12, New bank details, from today. Kestrel Supplies, yesterday, Invoice KS-1043, 3rd this month. Facilities, Monday, Lift maintenance on Friday.' },
        { kind: 'folder', w: 140, h: 58, quad: [[647, 413], [788, 420], [788, 475], [647, 472]], text: 'Quotes: Kestrel only', said: 'A folder in the letter tray, marked: Quotes: Kestrel only.' },
        { kind: 'note', w: 76, h: 70, quad: [[1031, 526], [1106, 528], [1104, 597], [1030, 595]], text: 'Kestrel – pay TODAY!', said: 'A sticky note on the screen: Kestrel – pay today!' },
        { kind: 'note', w: 80, h: 72, quad: [[1346, 533], [1427, 537], [1424, 609], [1344, 605]], text: 'KS-1043 – I’ll do it all', said: 'A second sticky note: KS-1043 – I’ll do it all.' }],
      vo: [{ id: 'C5-11', speaker: 'Narrator', text: 'Now it’s your turn. Look around Erica’s desk and inbox, and find the clues.' }],
      clues: [
        { key: 'tray', label: 'I’ll process this personally', x: 65.5, y: 71, place: 'the sticky notes', aria: 'the second sticky note on the screen',
          text: 'Erica keeps the Kestrel invoice to herself. One person handling every step is a warning sign.', principle: 'Keep incompatible duties separate' },
        { key: 'mail-3rd', label: 'Same supplier again', mail: 1, place: 'Erica’s inbox', aria: 'an email from Kestrel Supplies about invoice KS-1043',
          text: 'A third Kestrel invoice this month. A supplier that keeps coming back can hide an undeclared link.', principle: 'Declare conflicts of interest' },
        { key: 'sticky', label: 'Payments become urgent', x: 46.5, y: 67, place: 'the sticky notes', aria: 'the sticky note on the screen',
          text: 'A note says to pay Kestrel today. Urgency was used to skip the usual checks.', principle: 'Respond to pressure appropriately' },
        { key: 'mail-bank', label: 'Supplier bank details change', mail: 0, place: 'Erica’s inbox', aria: 'an email from Kestrel Supplies about bank details',
          text: 'Kestrel’s bank account changed by email. Erica updated it herself, and nobody verified it.', principle: 'Verify important information' },
        { key: 'quote', label: 'No competitive quotations', x: 25, y: 49, place: 'the letter tray', aria: 'the folder in the letter tray',
          text: 'One quotation on file. Nobody compared Kestrel’s price with anyone else’s.', principle: 'Follow controls and approval requirements' },
        { key: 'cal', label: 'Erica refuses annual leave', x: 24.6, y: 34, place: 'the wall calendar', aria: 'the wall calendar',
          text: 'Twenty days of leave unused. While nobody covers her work, nobody else sees it.', principle: 'Keep incompatible duties separate' }],
      decoys: [
        { key: 'phone', x: 76.5, y: 62, aria: 'the desk phone', text: 'An ordinary desk phone.' },
        { key: 'mug', x: 89, y: 69, aria: 'the mug', text: 'Just Erica’s coffee.' },
        { key: 'book', x: 79, y: 82, aria: 'the notebook', text: 'Meeting notes. Nothing out of place.' },
        { key: 'mail-fm', mail: 2, aria: 'an email from Facilities', text: 'A routine notice from Facilities.' }],
      question: 'Would you raise a concern?',
      answers: [
        { key: 'y', label: 'Yes', right: true, feedback: 'Yes. You don’t need proof. Together, these clues are a reasonable concern, and raising one is not an accusation.' },
        { key: 'n', label: 'Not yet', feedback: 'Many people wait for proof. You don’t need it: a reasonable concern is enough to speak up, and raising one is not an accusation.' }],
      words: { counter: 'Clues', of: 'clues found', hint: 'Show a hint', hintLine: 'Look near {place}.', possible: 'Possible clue: {what}', found: 'Clue found: {label}. Show the clue again',
        badge: 'Warning sign {n}', decoy: 'Nothing unusual here', principle: 'Principle bypassed:', all: 'All six clues found', then: 'Answer the question to continue.', right: 'That’s right.', wrong: 'Not quite.',
        yours: ', your answer', expected: ', the expected answer', notExpected: ', not the expected answer' } },
    /* The debrief (ClueDebrief): every warning sign again with the principle it bypassed (from the hunt's own data), the ACFE figure, and the
       three other signs C5-13 names, as the Narrator says them. */
    { id: 'c5-debrief', template: 'debrief', title: 'What you found', hunt: 'c5-hunt', frames: 'c5-reflect',   // each card with its moment's picture, as the reflection showed them (user, 4 Dec 2026)
      sign: 'Warning sign {n}', principle: 'Principle bypassed:', moreTitle: 'Other things you might notice',
      fact: { figure: '84%', text: 'of fraudsters showed at least one behavioural red flag.', source: 'Occupational Fraud 2026: A Report to the Nations' },
      more: ['A sudden change in lifestyle', 'Round-dollar invoices', 'Manual journal entries near month-end'],
      vo: [
        { id: 'C5-12', speaker: 'Narrator', text: 'You don’t need proof to speak up – only a reasonable concern. Each clue points to a principle from Chapter 3 that was bypassed.' },
        { id: 'C5-13', speaker: 'Narrator', text: 'Most people who commit fraud show at least one behavioural warning sign – like never taking leave. Other things you might notice include a sudden change in lifestyle, round-dollar invoices, and manual journal entries near month-end. A warning sign is a reason to ask questions, not proof of fraud. Consider the circumstances, supporting evidence and any pattern of concerns.' }] }
  ];
})();
