// Tlachihuani has its own release lifecycle and installer, shared by both website languages.
// Use the verified public release list: never construct an unverified ZIP URL.
export const tlachihuaniRelease = {
  version: '1.4.0',
  repoUrl: 'https://github.com/XAIHT/Tlachihuani',
  issuesUrl: 'https://github.com/XAIHT/Tlachihuani/issues',
  releaseUrl: 'https://github.com/XAIHT/Tlachihuani/releases',
  downloadUrl: 'https://github.com/XAIHT/Tlachihuani/releases',
  guideUrl: '/tlachihuani#setup',
} as const;
