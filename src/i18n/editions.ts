export type Lang = 'en' | 'es';

export function isLang(value: string | null): value is Lang {
  return value === 'en' || value === 'es';
}

function edition(repository: string, version: string, label: string, language: string) {
  const repoUrl = `https://github.com/XAIHT/${repository}`;
  const tag = `v${version}`;
  const installerTag = tag;
  const installerName = `${repository}_Release_${installerTag}_Win11x64.zip`;
  const installerUrl = `${repoUrl}/releases/download/${installerTag}/${installerName}`;
  return {
    repository, version, tag, label, language, repoUrl, installerTag, installerName,
    releaseUrl: `${repoUrl}/releases/tag/${tag}`,
    installerUrl,
    checksumUrl: `/api/downloads/${installerName}.sha256`,
    sourceUrl: `${repoUrl}/archive/refs/tags/${tag}.zip`,
    sourceFolder: `${repository}-${version}`,
    docsUrl: `${repoUrl}/blob/main/README.md`,
    issuesUrl: `${repoUrl}/issues`,
  };
}

// The source tag, Windows ZIP and checksum always move together in both editions.
export const LATEST_RELEASE = '2.3.0';
export const editions = {
  en: edition('Tlamatini', LATEST_RELEASE, 'English edition', 'English'),
  es: edition('Tlamatini-Spanish', LATEST_RELEASE, 'Edición en español', 'Español'),
} satisfies Record<Lang, ReturnType<typeof edition>>;

export function localizePath(path: string, lang: Lang): string {
  const url = new URL(path, 'https://xaiht.org');
  url.searchParams.set('lang', lang);
  return `${url.pathname}${url.search}${url.hash}`;
}
