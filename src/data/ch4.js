/* Chapter 4 · Meet Erica. Lines: VO script v1.2 (C4-01 to C4-05), word for word. The VO script's direction: "Erica at her desk. Colleagues around her."
   Pictures: the approved office (v3), the same office nearer (v2) for the lesson, and Erica holding a folder (asset E-01, the Chapter 4 pose in
   the Character Bible). The colleague in C4-03 is a voice from out of the picture: the bubble sits at the top right, at the edge.
   On a phone and a tall upright tablet each screen is a taller cut, centred on Erica (SC-06). Board "Chapter 4: meet Erica", approved 3 Dec 2026.
   On a smaller picture (a laptop window) the tags and the lesson card keep clear of her face by their width, and the prompts follow the card (SC-07). */
(function () {
  var OFFICE = 'media/img/bg-ap-desk.webp', NEAR = 'media/img/bg-ap-desk-near.webp';
  var ERICA = 'media/img/erica-home.webp';   // asset E-01: holding a folder, friendly smile
  COURSE.built[4] = [
    { id: 'c4-meet', template: 'scene', title: 'Meet Erica', bg: OFFICE, cut: { phone: '3 / 2', upright: '1 / 1' },
      cast: [{ img: ERICA, left: 43, bottom: 2, height: 88, shadow: { left: 41, width: 16 }, cut: { upright: 55 } }],
      alt: 'Erica stands in an open-plan office, holding a folder and smiling.',
      vo: [
        /* the fourth tag is the storyboard's "Never takes leave", for the words "She hasn't taken a proper holiday in years" (decided on the board) */
        { id: 'C4-01', speaker: 'Narrator', text: 'This is Erica. Fourteen years with the company. Reliable. Helpful. She hasn’t taken a proper holiday in years.',
          traits: { items: ['Fourteen years with the company', 'Reliable', 'Helpful', { text: 'Never takes leave', at: 'She hasn’t taken a proper holiday' }], left: 20, top: 14, width: 23, upright: { left: 4, top: 14 } }, keep: true },
        { id: 'C4-02', speaker: 'Erica', text: 'Leave it with me. I’ll sort it out.', bubble: { left: 57, top: 9, side: 'left', upright: { left: 68, top: 12 } } },
        { id: 'C4-03', speaker: 'Colleague', text: 'If Erica approved it, it must be okay.', bubble: { left: 74, top: 3, upright: { left: 68, top: 3 } } }
      ] },
    { id: 'c4-trust', template: 'scene', title: 'Trust is never a control', bg: NEAR, cut: { phone: '16 / 9', upright: '1 / 1' },
      cast: [{ img: ERICA, left: 38, bottom: -80, height: 172, cut: { upright: 64 } }],   // nearer: from the waist up
      alt: 'Erica in the same office, seen nearer, from the waist up.',
      vo: [
        { id: 'C4-04', speaker: 'Narrator', text: 'Trust is a good thing. But trust is never a control. An earlier approval – even Erica’s – never replaces your own checks.',
          lesson: { text: 'Trust is never a control.', left: 5, top: 22, width: 31 }, keep: true },
        { id: 'C4-05', speaker: 'Narrator', text: 'Watch the requests and decisions that follow. Some may seem routine. Consider which checks are needed and whether anything deserves clarification.',
          traits: { items: ['Which checks are needed', 'Whether anything deserves clarification'], under: true } }
      ] }
  ];
})();
