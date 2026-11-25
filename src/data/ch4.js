/* Chapter 4 · Meet Erica. Lines: VO script v1.2 (C4-01 to C4-05), word for word. Storyboard v5: "Erica at her desk. Colleagues around her."
   Pictures: the approved office (v3) and Erica holding a folder (asset E-01, the Chapter 4 pose in the Character Bible). The colleague in C4-03 is a voice only. */
(function () {
  var OFFICE = 'media/img/bg-ap-desk.webp';
  var ERICA = { img: 'media/img/erica-home.webp', left: 43, bottom: 2, height: 88, shadow: { left: 41, width: 16 } };   // asset E-01: holding a folder, friendly smile
  COURSE.built[4] = [
    { id: 'c4-meet', template: 'scene', title: 'Meet Erica', bg: OFFICE, cast: [ERICA],
      alt: 'Erica stands in an open-plan office, holding a folder and smiling.',
      vo: [
        { id: 'C4-01', speaker: 'Narrator', text: 'This is Erica. Fourteen years with the company. Reliable. Helpful. She hasn’t taken a proper holiday in years.',
          traits: { items: ['Fourteen years with the company', 'Reliable', 'Helpful'], left: 5, top: 14 }, keep: true },
        { id: 'C4-02', speaker: 'Erica', text: 'Leave it with me. I’ll sort it out.', bubble: { left: 57, top: 9, side: 'left', upright: { left: 65, top: 9 } } },
        { id: 'C4-03', speaker: 'Colleague', text: 'If Erica approved it, it must be okay.', bubble: { left: 76, top: 44 } }
      ] },
    { id: 'c4-trust', template: 'scene', title: 'Trust is never a control', bg: OFFICE, cast: [ERICA],
      alt: 'Erica in the office, as before.',
      vo: [
        { id: 'C4-04', speaker: 'Narrator', text: 'Trust is a good thing. But trust is never a control. An earlier approval – even Erica’s – never replaces your own checks.',
          lesson: { text: 'Trust is never a control.', left: 5, top: 16 }, keep: true },
        { id: 'C4-05', speaker: 'Narrator', text: 'Watch the requests and decisions that follow. Some may seem routine. Consider which checks are needed and whether anything deserves clarification.' }
      ] }
  ];
})();
