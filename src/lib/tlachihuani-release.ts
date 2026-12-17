// Tlachihuani has its own release lifecycle and installer, shared by both website languages.
// Use the verified public release list: never construct an unverified ZIP URL.
const version = '1.8.0';

export const tlachihuaniRelease = {
  version,
  checksumUrl: `/downloads/Tlachihuani_Release_v${version}_Win11x64.zip.sha256`,
  repoUrl: 'https://github.com/XAIHT/Tlachihuani',
  issuesUrl: 'https://github.com/XAIHT/Tlachihuani/issues',
  releaseUrl: 'https://github.com/XAIHT/Tlachihuani/releases',
  downloadUrl: 'https://github.com/XAIHT/Tlachihuani/releases',
  guideUrl: '/tlachihuani#setup',
} as const;
