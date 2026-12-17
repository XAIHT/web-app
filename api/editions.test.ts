import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { editions, isLang, LATEST_RELEASE, localizePath } from '@/i18n/editions';
import { developerInstallation, installationSteps } from '@/i18n/installation';
import { tlachihuaniRelease } from '@/lib/tlachihuani-release';
import { translations } from '@/i18n/translations';

describe('language selects the application edition', () => {
  it('advertises 2.2.0 as the one latest release for both editions', () => {
    expect(LATEST_RELEASE).toBe('2.2.0');
    expect(editions.en.version).toBe(LATEST_RELEASE);
    expect(editions.es.version).toBe(LATEST_RELEASE);
    expect(readFileSync('index.html', 'utf8')).toContain(`Tlamatini ${LATEST_RELEASE}`);
  });

  it.each(['en', 'es'] as const)('explains the source of a message and a correction in %s', lang => {
    const { voiceMode, home } = translations[lang];
    expect(voiceMode.intro).toContain('Mic');
    expect(voiceMode.intro).toMatch(lang === 'en' ? /Talk.*type.*aloud.*correct/ : /Hablar.*escribiste.*voz alta.*corregir/);
    expect(home.tools.items.find(item => item.id === 'prompt_catalog')?.desc).toContain('93');
    expect(home.tools.items.find(item => item.id === 'human_control')?.desc).toMatch(/protected actions|acciones protegidas/);
    expect(installationSteps(lang).install_tlamatini).toContain('SHA-256');
  });

  it('offers the matching setup video in each language', () => {
    expect(translations.en.setupVideo.videoId).toBe('8bQcWyqL9kg');
    expect(translations.en.setupVideo.duration).toBe('10:06');
    expect(translations.es.setupVideo.videoId).toBe('RLNHQi8KBNo');
    expect(translations.es.setupVideo.duration).toBe('10:07');
    expect(translations.es.setupVideo.action).toBe('Ver guía en español');
    expect(translations.es.setupVideo.language).toBe('Video en español');
    expect(translations.es.setupVideo.description).toContain('edición en español');
  });

  it.each(['en', 'es'] as const)('keeps all %s product destinations in the correct repository', lang => {
    const e = editions[lang];
    const repository = lang === 'en' ? 'Tlamatini' : 'Tlamatini-Spanish';
    const base = `https://github.com/XAIHT/${repository}`;
    expect(e.repoUrl).toBe(base);
    expect(e.tag).toBe(`v${LATEST_RELEASE}`);
    expect(e.releaseUrl).toBe(`${base}/releases/tag/${e.tag}`);
    expect(e.installerTag).toBe(e.tag);
    expect(e.installerName).toBe(`${repository}_Release_v${LATEST_RELEASE}_Win11x64.zip`);
    expect(e.installerUrl).toBe(`${base}/releases/download/${e.tag}/${e.installerName}`);
    expect(e.sourceUrl).toBe(`${base}/archive/refs/tags/${e.tag}.zip`);
    expect(e.docsUrl).toBe(`${base}/blob/main/README.md`);
    expect(e.issuesUrl).toBe(`${base}/issues`);
    const steps = installationSteps(lang);
    expect(e.checksumUrl).toBe(`/api/downloads/${repository}_Release_v${LATEST_RELEASE}_Win11x64.zip.sha256`);
    expect(translations[lang].edition.description).not.toMatch(/temporarily|temporalmente/i);
    expect(translations[lang].edition.download).toContain(e.installerTag);
    expect(translations[lang].edition.description).toContain(e.installerTag);
    expect(steps.install_tlamatini).toContain(`](${e.installerUrl})`);
    expect(steps.install_tlamatini).toContain(`](${e.checksumUrl})`);
    expect(steps.install_tlamatini).not.toContain(e.sourceUrl);
    expect(developerInstallation(lang)).toContain(e.sourceUrl);
    expect(developerInstallation(lang)).toContain(`cd ${e.sourceFolder}`);
    expect(developerInstallation(lang)).toContain('python.exe Tlamatini/manage.py createsuperuser');
    expect(developerInstallation(lang)).not.toContain('Activate.ps1');
    expect(translations[lang].edition.download).toContain(lang.toUpperCase());
    expect(translations[lang].edition.source).toContain(lang.toUpperCase());
  });

  it('links both languages to the verified Tlachihuani checksum', () => {
    const { version, checksumUrl } = tlachihuaniRelease;
    const name = `Tlachihuani_Release_v${version}_Win11x64.zip`;
    const digest = 'c53b20f11c471966a6e290cd6f95c3c9978f69ff4b19de79bdbf6d0cb06f9f06';
    expect(checksumUrl).toBe(`/downloads/${name}.sha256`);
    expect(readFileSync(`public${checksumUrl}`, 'utf8').trimEnd()).toBe(`${digest}  ${name}`);
    for (const lang of ['en', 'es'] as const) {
      expect(installationSteps(lang).configure_torrenter).toContain(`](${checksumUrl})`);
    }
  });

  it('uses the installer edition label next to download buttons only', () => {
    const badge = readFileSync('src/components/EditionDetails.tsx', 'utf8');
    expect(badge).toContain('forDownload ? edition.installerTag : edition.tag');
    for (const component of ['AsciiIntro', 'EditionDetails', 'Footer']) {
      const source = readFileSync(`src/components/${component}.tsx`, 'utf8');
      expect(source).toContain('<EditionLabel forDownload />');
      expect(source).toContain('href={edition.installerUrl}');
    }
    for (const page of ['Home', 'Launch', 'Tlamatini']) {
      expect(readFileSync(`src/pages/${page}.tsx`, 'utf8')).toContain('<EditionLabel />');
    }
  });

  it('translates instructions without translating commands, models, or filenames', () => {
    const es = installationSteps('es');
    expect(es.install_tlamatini).toContain('Descarga Tlamatini en español');
    expect(es.install_tlamatini).not.toContain('Option A');
    expect(es.install_tlamatini).toContain('Installer.exe');
    expect(es.configure_models).toContain('Acerca de -> Uso');
    expect(es.configure_models).toContain('Config -> Modelos');
    expect(es.sign_in_ollama).toContain('ollama signin');
    expect(es.download_models).toContain('ollama pull nomic-embed-text');
    expect(JSON.stringify(es)).not.toMatch(/github\.com\/XAIHT\/Tlamatini\//);
  });

  it('preserves routes, anchors, and unrelated query values in shareable URLs', () => {
    expect(localizePath('/tlamatini?campaign=launch#live-editor', 'es'))
      .toBe('/tlamatini?campaign=launch&lang=es#live-editor');
    expect(localizePath('/launch?lang=es#terminater', 'en'))
      .toBe('/launch?lang=en#terminater');
    expect(localizePath('/', 'es')).toBe('/?lang=es');
    expect(localizePath('/login?return=%2Ftlamatini', 'es')).toBe('/login?return=%2Ftlamatini&lang=es');
    for (const value of [null, '', 'fr', 'ES', 'es-MX']) expect(isLang(value)).toBe(false);
    expect(isLang('en')).toBe(true);
    expect(isLang('es')).toBe(true);
  });

  it('centralizes product URLs rather than hiding English-only links in components', () => {
    function files(dir: string): string[] {
      return readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
        entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]);
    }
    for (const path of files('src').filter(path => /\.tsx?$/.test(path) && !path.endsWith('editions.ts'))) {
      expect(readFileSync(path, 'utf8'), path).not.toMatch(/https:\/\/github\.com\/XAIHT\/Tlamatini/);
    }
  });
});
