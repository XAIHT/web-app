// Tlachihuani has its own release lifecycle and installer, shared by both UI languages.
// Use the verified public release list: never construct an unverified ZIP URL.
export const tlachihuaniRelease = {
  version: '1.2.1',
  repoUrl: 'https://github.com/angelahack1/Tlachihuani',
  issuesUrl: 'https://github.com/angelahack1/Tlachihuani/issues',
  releaseUrl: 'https://github.com/angelahack1/Tlachihuani/releases',
  downloadUrl: 'https://github.com/angelahack1/Tlachihuani/releases',
  guideUrl: '/tlachihuani#setup',
} as const;
