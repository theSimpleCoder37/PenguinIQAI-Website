/**
 * App tour data: the six real PenguinIQ AI screenshots.
 *
 * Coordinates are measured directly against the supplied 1280 × 2048
 * screenshots (verified with a 128 px / 256 px measurement grid over each
 * image, then re-checked visually in the rendered tour):
 *
 *   target: point on the exact UI element the arrow must touch
 *   pin: centre of the numbered marker, placed in nearby whitespace
 *   mark: optional hand-drawn underline / bracket focus mark
 *   deco: always-on subtle emphasis that is not a numbered annotation
 *
 * The SVG overlay for every screen uses viewBox="0 0 1280 2048" and shares
 * the exact aspect-ratio box with the screenshot. Original screenshot files
 * are never modified. Copy is short simple English with light Hinglish where it sounds natural.
 */

export const SCREEN_W = 1280;
export const SCREEN_H = 2048;

export const SCREENS = [
  {
    id: 'home',
    file: '01-home',
    tab: 'Home',
    kicker: 'Home: three tools, one tap away',
    alt: 'PenguinIQ AI home screen with Answer Maker, Exercise Maker and Learner Buddy for Class 11 Science.',
    deco: [
      { type: 'underline', x1: 232, x2: 1052, y: 842 },
    ],
    annotations: [
      {
        target: { x: 184, y: 440 },
        pin: { x: 88, y: 440 },
        mark: { type: 'underline', x1: 268, x2: 452, y: 462 },
        title: 'Answer Maker',
        body: 'Ask a question and get an exam ready answer, with the textbook source and page number.',
      },
      {
        target: { x: 184, y: 585 },
        pin: { x: 88, y: 585 },
        mark: { type: 'underline', x1: 268, x2: 468, y: 608 },
        title: 'Exercise Maker',
        body: 'Pick a chapter and get a practice paper made only for that chapter.',
      },
      {
        target: { x: 184, y: 718 },
        pin: { x: 88, y: 718 },
        mark: { type: 'underline', x1: 268, x2: 440, y: 740 },
        title: 'Learner Buddy',
        body: 'Concept not clear yet? Get a simple explanation, step by step.',
      },
    ],
  },
  {
    id: 'answer',
    file: '02-answer',
    tab: 'Answer Maker',
    kicker: 'Answers you can verify in the book',
    alt: 'PenguinIQ AI Answer Maker screen showing a projectile motion answer, a labelled diagram and sources S1 to S6.',
    annotations: [
      {
        target: { x: 438, y: 218 },
        pin: { x: 92, y: 302 },
        title: 'Set your subject and chapter first',
        body: 'This tells the app what you are studying. The answer then comes from that chapter itself.',
      },
      {
        // Arrow approaches the generated diagram from the right side,
        // echoing the owner\u2019s hand-drawn reference.
        target: { x: 1048, y: 1012 },
        pin: { x: 1148, y: 852 },
        title: 'A diagram when you need one',
        body: 'For topics like projectile motion, the answer includes a labelled diagram. Seeing it makes the concept stick.',
      },
      {
        // Arrow approaches the sources from the lower-left, echoing the reference.
        target: { x: 212, y: 1442 },
        pin: { x: 96, y: 1612 },
        mark: { type: 'underline', x1: 196, x2: 540, y: 1472 },
        title: 'Tap a source to check the book',
        body: 'Tap a source like S1 or S2 to see which chapter and page the answer came from.',
      },
    ],
  },
  {
    id: 'buddy',
    file: '03-buddy',
    tab: 'Learner Buddy',
    kicker: 'Doubts, explained simply',
    alt: 'PenguinIQ AI Learner Buddy screen with a Hinglish question about chloroplast, a labelled chloroplast diagram and the Hinglish mode chip.',
    annotations: [
      {
        target: { x: 562, y: 378 },
        pin: { x: 92, y: 284 },
        title: 'Ask in your own language mix',
        body: 'English or Hinglish, whatever feels easy. This student asked in Hinglish for a labelled chloroplast diagram.',
      },
      {
        // One arrow to the whole diagram, never to every internal label.
        target: { x: 392, y: 726 },
        pin: { x: 212, y: 602 },
        title: 'A hard topic, with a diagram',
        body: 'Every part name and position is clear. The whole structure makes sense at a glance.',
      },
      {
        target: { x: 252, y: 1986 },
        pin: { x: 1036, y: 1986 },
        title: 'Hinglish mode, one tap away',
        body: 'Turn on the Hinglish chip at the bottom and keep studying in your own mix.',
      },
    ],
  },
  {
    id: 'exercise',
    file: '04-exercise',
    tab: 'Exercise Maker',
    kicker: 'A practice paper for your chapter',
    alt: 'PenguinIQ AI Exercise Maker screen: Maths 1 Straight Line practice paper, total marks 70, suggested time 90 minutes, Replace paper button.',
    annotations: [
      {
        target: { x: 452, y: 218 },
        pin: { x: 92, y: 218 },
        title: 'Select subject and chapter',
        body: 'Maths 1, Straight Line. The paper is made only for this chapter.',
      },
      {
        target: { x: 714, y: 352 },
        pin: { x: 1096, y: 352 },
        mark: { type: 'underline', x1: 182, x2: 648, y: 372 },
        extraBracket: { x: 1192, y1: 520, y2: 772 },
        title: 'Marks and time, clear upfront',
        body: 'Total 70 marks and 90 minutes, in the same format as the real paper, section wise.',
      },
      {
        target: { x: 1052, y: 1908 },
        pin: { x: 1042, y: 1736 },
        title: 'Need a fresh paper? One tap',
        body: 'Tap Replace paper and a fresh paper for the same chapter is ready.',
      },
    ],
  },
  {
    id: 'settings',
    file: '05-settings',
    tab: 'Settings',
    kicker: 'Setup, in about a minute',
    alt: 'PenguinIQ AI Settings sheet with the Class 11 selector, masked Gemini API key field, today usage card, theme controls and Get a free key button.',
    annotations: [
      {
        target: { x: 188, y: 1062 },
        pin: { x: 76, y: 1004 },
        title: 'Add your Gemini key in the app',
        body: 'Your key stays on your phone, inside the app only. Never enter it on this website.',
      },
      {
        target: { x: 168, y: 1502 },
        pin: { x: 88, y: 1502 },
        title: 'Today usage, right in front of you',
        body: 'You know how much quota is left in advance. No surprises in the middle of revision.',
      },
      {
        target: { x: 168, y: 1846 },
        pin: { x: 88, y: 1846 },
        mark: { type: 'underline', x1: 196, x2: 1084, y: 1902 },
        title: 'App theme, your choice',
        body: 'Light, Dark or System. Pick what is easy on your eyes while studying.',
      },
      {
        target: { x: 168, y: 1964 },
        pin: { x: 96, y: 1964 },
        title: 'No key yet? Start here',
        body: 'Tap Get a free key and follow the setup steps below.',
      },
    ],
  },
  {
    id: 'about',
    file: '06-about',
    tab: 'About',
    kicker: 'Made by a student, for students',
    alt: 'PenguinIQ AI About screen with the penguin artwork, the Why this exists section, developer Rehan Sayyed, social icons and the GitHub source link.',
    annotations: [
      {
        // The penguin artwork above stays completely untouched.
        target: { x: 182, y: 712 },
        pin: { x: 88, y: 712 },
        mark: { type: 'underline', x1: 182, x2: 330, y: 652 },
        title: 'Why this exists',
        body: 'Answers were easy to find online. The book page number never was. PenguinIQ AI was built for exactly that problem.',
      },
      {
        target: { x: 182, y: 868 },
        pin: { x: 88, y: 868 },
        mark: { type: 'underline', x1: 182, x2: 388, y: 892 },
        title: 'Who built it?',
        body: 'Rehan Sayyed, a computer science student and developer. He needed this himself, so he built it.',
      },
      {
        target: { x: 866, y: 1074 },
        pin: { x: 1118, y: 1074 },
        title: 'Connect, and see the code',
        body: 'Follow Rehan on social media, or open the open source code on GitHub.',
      },
    ],
  },
];
