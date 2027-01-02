import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import TlachihuaniShowcase, { CompanionFeatures, TlachihuaniTeaser } from '@/components/TlachihuaniShowcase';
import CompanionDownload from '@/components/CompanionDownload';
import { LanguageContext } from '@/i18n/context';
import { tlachihuaniCopy } from '@/i18n/tlachihuani';
import { editions, type Lang } from '@/i18n/editions';
import { tlachihuaniRelease } from '@/lib/tlachihuani-release';

function render(lang: Lang, component: ComponentType<{ compact?: boolean }>) {
  return renderToStaticMarkup(createElement(LanguageContext.Provider, {
    value: { lang, setLang: () => {}, toggle: () => {} },
  }, createElement(MemoryRouter, {}, createElement(component))));
}

describe('Tlachihuani public companion', () => {
  it.each(['en', 'es'] as const)('keeps %s on the public product and RC routes', lang => {
    const html = render(lang, TlachihuaniShowcase);
    expect(html).toContain(`href="/tlachihuani?lang=${lang}"`);
    expect(html).toContain(`href="/tlamatini-rc?lang=${lang}"`);
    expect(html).toContain(tlachihuaniCopy[lang].requirement);
    expect(html).toContain('HandGI');
    expect(html).toContain('/images/tlachihuani/handgi-window-library.webp');
    expect(html).not.toMatch(/<(?:button|video|select|canvas)\b/);
    expect(tlachihuaniCopy[lang].badges).toContain(lang === 'es' ? 'Interfaz solo en inglés' : 'English-only interface');
    expect(html).toContain('aria-labelledby="xt-showcase-title"');
    for (const component of [TlachihuaniTeaser, CompanionDownload]) {
      const entry = render(lang, component);
      expect(entry).toContain(`href="/tlachihuani?lang=${lang}"`);
      expect(entry).toContain('/images/tlachihuani/xt.webp');
      expect(entry).not.toContain('href="/login');
    }
  });

  it.each(['en', 'es'] as const)('renders every capability with its paired %s description', lang => {
    const html = render(lang, CompanionFeatures);
    const gestures = tlachihuaniCopy[lang].features.find(f => f.id === 'gestures')!;
    expect(gestures.desc).toMatch(/seven gestures|siete gestos/);
    expect(gestures.desc).toContain('Minimize Window');
    expect(gestures.desc).toMatch(/right hand|mano derecha/);
    expect(gestures.desc).toContain('Move Window');
    const setup = tlachihuaniCopy[lang].setup.steps.map(step => step.desc).join(' ');
    expect(setup).toMatch(/saved gestures take priority|gestos guardados tienen prioridad/);
    expect(setup).toContain('SHA-256');
    expect(gestures.desc).toContain('Last signs');
    expect(tlachihuaniCopy[lang].features.map(f => f.id)).toEqual(['gestures', 'remote', 'downloads', 'flows', 'tray']);
    for (const feature of tlachihuaniCopy[lang].features) {
      expect(html).toContain(feature.title);
      expect(feature.desc.trim().length).toBeGreaterThan(40);
    }
    expect(html.match(/<article\b/g)).toHaveLength(5);
    expect(html).not.toMatch(/undefined|\[object Object\]/);
  });

  it.each(['en', 'es'] as const)('explains upright and tilted signs, Tab actions and key release in %s', lang => {
    const copy = tlachihuaniCopy[lang];
    const answers = copy.faq.items.map(item => item.answer).join(' ');
    for (const hand of ['Left', 'Right']) {
      for (const direction of ['Up', 'Down']) expect(answers).toContain(`${hand}-Palm-${direction} Hand`);
      expect(answers).toContain(`${hand}-side Hand`);
      expect(answers).toContain(`${hand} tilted palm`);
      expect(answers).toContain(`${hand} tilted back of hand`);
    }
    for (const label of ['Open hand', '12°', '18°', '100°', 'Alt+Tab', 'Ctrl+Tab', 'Left lock',
      '250 ms', 'Indifferent', 'Not present', 'Practice', '10 × 10']) {
      expect(answers).toContain(label);
    }
    expect(answers).toContain(lang === 'es' ? 'Relaja la izquierda' : 'Relax your left hand');
    expect(answers).toContain(lang === 'es' ? '15 señas por mano' : '15 signs per hand');
    expect(answers).toContain(lang === 'es' ? '22 señas' : '22 built-in signs');
    expect(answers).toContain(lang === 'es' ? 'vista previa' : 'preview');
    expect(answers).toContain('Page Down');
    expect(copy.intro).toContain('HandGI');
    expect(copy.teaser).toContain('HandGI');
    expect(copy.intro).toContain('Alt+Tab');
    expect(copy.intro).toContain('Ctrl+Tab');
  });

  it.each(['en', 'es'] as const)('explains that a held window survives an unclear picture in %s', lang => {
    const answers = tlachihuaniCopy[lang].faq.items.map(item => item.answer).join(' ');
    expect(answers).toContain('1.11.0');
    expect(answers).toContain(lang === 'es' ? 'imagen poco clara' : 'unclear picture');
    expect(answers).toContain(lang === 'es' ? '0.4 segundos' : '0.4 seconds');
    expect(answers).toContain(lang === 'es' ? 'espera por mano perdida' : 'lost-hand wait');
  });

  it.each(['en', 'es'] as const)('explains how old accounts are cleared in %s', lang => {
    const answer = tlachihuaniCopy[lang].faq.items.find(item => item.answer.includes('Erase old accounts…'))?.answer ?? '';
    expect(answer).toContain('1.14.0');
    expect(answer).toContain('Services… → xaiht.org → Accounts…');
    expect(answer).toContain(lang === 'es' ? 'siete días' : 'seven days');
    expect(answer).toContain(lang === 'es' ? 'no se puede deshacer' : 'cannot be undone');
  });

  it.each(['en', 'es'] as const)('explains that several accounts stay connected in %s', lang => {
    const answer = tlachihuaniCopy[lang].faq.items.find(item => item.answer.includes('1.14.1'))?.answer ?? '';
    expect(answer).toContain('Services… → xaiht.org → Connect…');
    expect(answer).toContain(lang === 'es' ? 'ocho cuentas' : 'eight xaiht.org accounts');
    expect(answer).toContain(lang === 'es' ? 'clave nueva' : 'new key');
  });

  it.each(['en', 'es'] as const)('says what Tlamatini can set up and what stays with the person in %s', lang => {
    const answer = tlachihuaniCopy[lang].faq.items[0].answer;
    for (const text of ['Tlamatini 2.5.2', 'Tlachihuani 1.15.1', 'Practice']) expect(answer).toContain(text);
    expect(answer).toContain(lang === 'es' ? 'Tú pegas la clave' : 'You paste your computer key');
    expect(answer).toContain(lang === 'es' ? 'siempre espera tu respuesta' : 'always waits for your answer');
  });

  it.each(['en', 'es'] as const)('says which palm signs a new installation switches on in %s', lang => {
    const answers = tlachihuaniCopy[lang].faq.items.map(item => item.answer).join(' ');
    expect(answers).toContain(lang === 'es' ? 'la palma derecha sube el volumen' : 'your right palm turns the volume up');
    expect(answers).not.toMatch(/four palm signs start off|cuatro de palma empiezan desactivadas/);
  });

  it.each(['en', 'es'] as const)('explains a repeated palm gesture without promising it never happens in %s', lang => {
    const answer = tlachihuaniCopy[lang].faq.items.find(item => item.answer.includes('1.14.2'))?.answer ?? '';
    expect(answer).toContain(lang === 'es' ? 'menos probable' : 'less likely');
    expect(answer).toContain(lang === 'es' ? 'Todavía puede pasar' : 'It can still happen');
  });

  it.each(['en', 'es'] as const)('distinguishes keeping a download from authorizing erasure in %s', lang => {
    const answer = tlachihuaniCopy[lang].faq.items.find(item => item.answer.includes('Erase files…'))?.answer ?? '';
    for (const term of ['Remove record', 'Review erasure', 'Authorize erasure', 'bytes']) {
      expect(answer).toContain(term);
    }
    expect(answer).toContain(lang === 'es' ? 'dos minutos' : 'two minutes');
    const copies = tlachihuaniCopy[lang].faq.items.find(item => item.answer.includes('content_generated'))?.answer ?? '';
    expect(copies).toContain('Tlachihuani 1.15.1');
    expect(copies).toContain(lang === 'es' ? 'si consta que la creó' : 'cannot prove it created');
    expect(copies).toContain(lang === 'es' ? 'se interrumpe' : 'interruption');
  });

  it('keeps the companion download separate from either Tlamatini installer', () => {
    const url = new URL(tlachihuaniRelease.downloadUrl);
    expect(url.protocol).toBe('https:');
    expect(url.hostname).toBe('github.com');
    expect(url.pathname).toBe('/XAIHT/Tlachihuani/releases');
    expect(tlachihuaniRelease.guideUrl).toBe('/tlachihuani#setup');
    expect(tlachihuaniRelease.downloadUrl).not.toBe(editions.en.installerUrl);
    expect(tlachihuaniRelease.downloadUrl).not.toBe(editions.es.installerUrl);
  });

  it('names Tlachihuani 1.15.1 and keeps every companion link in XAIHT/Tlachihuani', () => {
    expect(tlachihuaniRelease.version).toBe('1.15.1');
    const filename = 'Tlachihuani_Release_v1.15.1_Win11x64.zip';
    expect(tlachihuaniRelease.installerUrl).toBe(
      `https://github.com/XAIHT/Tlachihuani/releases/download/v1.15.1/${filename}`,
    );
    expect(tlachihuaniRelease.checksumUrl).toBe(`/api/downloads/${filename}.sha256`);
    for (const link of [tlachihuaniRelease.repoUrl, tlachihuaniRelease.issuesUrl, tlachihuaniRelease.releaseUrl, tlachihuaniRelease.downloadUrl]) {
      expect(new URL(link).pathname.startsWith('/XAIHT/Tlachihuani')).toBe(true);
    }
  });
});
