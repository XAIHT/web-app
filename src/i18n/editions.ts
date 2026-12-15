export type Lang = 'en' | 'es';

export function isLang(value: string | null): value is Lang {
  return value === 'en' || value === 'es';
}

export const WINDOWS_DOWNLOAD_VERSION = '2.1.1';

function edition(repository: string, version: string, label: string, language: string) {
  const repoUrl = `https://github.com/XAIHT/${repository}`;
  const tag = `v${version}`;
  const installerTag = `v${WINDOWS_DOWNLOAD_VERSION}`;
  const installerName = `${repository}_Release_${installerTag}_Win11x64.zip`;
  const installerUrl = `${repoUrl}/releases/download/${installerTag}/${installerName}`;
  return {
    repository, version, tag, label, language, repoUrl, installerTag, installerName,
    releaseUrl: `${repoUrl}/releases/tag/${tag}`,
    installerUrl,
    checksumUrl: `/downloads/${installerName}.sha256`,
    sourceUrl: `${repoUrl}/archive/refs/tags/${tag}.zip`,
    sourceFolder: `${repository}-${version}`,
    docsUrl: `${repoUrl}/blob/main/README.md`,
    issuesUrl: `${repoUrl}/issues`,
  };
}

// Keep 2.2.0 source and release notes visible while the verified 2.1.1 Windows ZIPs are offered.
// Each edition retains its own repository and Windows release asset naming contract.
export const LATEST_RELEASE = '2.2.0';
export const editions = {
  en: edition('Tlamatini', LATEST_RELEASE, 'English edition', 'English'),
  es: edition('Tlamatini-Spanish', LATEST_RELEASE, 'Edición en español', 'Español'),
} satisfies Record<Lang, ReturnType<typeof edition>>;

export function localizePath(path: string, lang: Lang): string {
  const url = new URL(path, 'https://xaiht.org');
  url.searchParams.set('lang', lang);
  return `${url.pathname}${url.search}${url.hash}`;
}
