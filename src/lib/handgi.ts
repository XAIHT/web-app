// One custom example, built in the Windows editor. The photos follow its right-hand lane.
export const exampleSigns = [
  { id: 'open', src: '/images/tlachihuani/handgi-sign-open.webp' },
  { id: 'peace', src: '/images/tlachihuani/handgi-sign-peace.webp' },
  { id: 'fist', src: '/images/tlachihuani/handgi-sign-fist.webp' },
] as const;

// Callouts sit beside the native controls. Keep coordinates in original screenshot pixels.
export const dialogGuide = [
  {
    id: 'library', src: '/images/tlachihuani/handgi-window-library.webp', width: 1864, height: 1142,
    labels: [['Statics', 176, 279], ['Dynamics', 199, 473]],
  },
  {
    id: 'editor', src: '/images/tlachihuani/handgi-window-editor.webp', width: 1864, height: 1142,
    labels: [['Gesture name · Action', 1384, 126], ['Add stage', 387, 470], ['Accept', 1521, 1095]],
  },
  {
    id: 'practice', src: '/images/tlachihuani/handgi-window-practice.webp', width: 1744, height: 1157,
    labels: [['Next stage', 1396, 502], ['Done', 1651, 1016]],
  },
  {
    id: 'saved', src: '/images/tlachihuani/handgi-window-saved.webp', width: 1864, height: 1142,
    labels: [['On', 365, 775], ['Turn on hand control', 1416, 1094]],
  },
] as const;
