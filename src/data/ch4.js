/* Chapter 4 · Meet Erica. Lines: VO script v1.1 (C4-01 to C4-05), word for word. Storyboard v5: "Erica at her desk. Colleagues around her."
   Pictures: the approved office (v3) and Erica's phone pose stand in until the pose pack is made. The colleague in C4-03 is a voice only. */
(function () {
  var OFFICE = 'media/img/bg-ap-desk.webp';
  var ERICA = { img: 'media/img/erica-phone.webp', left: 38, bottom: 0, height: 90, shadow: { left: 40, width: 24 } };
  COURSE.built[4] = [
    { id: 'c4-meet', template: 'scene', title: 'Meet Erica', bg: OFFICE, cast: [ERICA],
      alt: 'Erica stands at her desk in an open-plan office, on the phone.',
      vo: [
        { id: 'C4-01', speaker: 'Narrator', text: 'This is Erica. Fourteen years with the company. Reliable. Helpful. She hasn’t taken a proper holiday in years.',
          traits: { items: ['Fourteen years with the company', 'Reliable', 'Helpful'], left: 5, top: 14 }, keep: true },
        { id: 'C4-02', speaker: 'Erica', text: 'Leave it with me. I’ll sort it out.', bubble: { left: 54, top: 9, side: 'left' } },
        { id: 'C4-03', speaker: 'Colleague', text: 'If Erica approved it, it must be okay.', bubble: { left: 76, top: 44 } }
      ] },
    { id: 'c4-trust', template: 'scene', title: 'Trust is never a control', bg: OFFICE, cast: [ERICA],
      alt: 'Erica at her desk, as before.',
      vo: [
        { id: 'C4-04', speaker: 'Narrator', text: 'Trust is a good thing. But trust is never a control. An earlier approval – even Erica’s – never replaces your own checks.',
          lesson: { text: 'Trust is never a control.', left: 5, top: 16 }, keep: true },
        { id: 'C4-05', speaker: 'Narrator', text: 'Over the next few scenes, watch closely. Nothing looks wrong. That’s the point.' }
      ] }
  ];
})();
