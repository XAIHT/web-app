// Tlachihuani has its own release lifecycle and installer, shared by both website languages.
// Use the verified public release list: never construct an unverified ZIP URL.
const version = '1.11.0';

const repository = 'Tlachihuani';
const tag = `v${version}`;
const installerName = `${repository}_Release_${tag}_Win11x64.zip`;

export const tlachihuaniRelease = {
  repository, tag, installerName,
  installerUrl: `https://github.com/XAIHT/${repository}/releases/download/${tag}/${installerName}`,
  version,
  checksumUrl: `/api/downloads/${installerName}.sha256`,
  repoUrl: 'https://github.com/XAIHT/Tlachihuani',
  issuesUrl: 'https://github.com/XAIHT/Tlachihuani/issues',
  releaseUrl: 'https://github.com/XAIHT/Tlachihuani/releases',
  downloadUrl: 'https://github.com/XAIHT/Tlachihuani/releases',
  guideUrl: '/tlachihuani#setup',
} as const;
