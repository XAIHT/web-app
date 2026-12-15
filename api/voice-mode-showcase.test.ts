import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { translations } from '@/i18n/translations';
import { editions } from '@/i18n/editions';

describe('Voice Mode showcase', () => {
  it('leads the product showcases on every public page', () => {
    for (const page of ['Home', 'Tlamatini', 'Launch']) {
      const source = readFileSync(resolve(`src/pages/${page}.tsx`), 'utf8');
      expect(source.match(/<VoiceModeShowcase \/>/g)).toHaveLength(1);
      expect(source.indexOf('<VoiceModeShowcase />')).toBeLessThan(source.indexOf('<LiveEditorShowcase />'));
    }
  });

  it.each(['en', 'es'] as const)('tells the same conversation in %s', lang => {
    const copy = translations[lang].voiceMode;
    const other = translations[lang === 'en' ? 'es' : 'en'].voiceMode;
    expect(copy.label).toContain(editions[lang].tag);
    expect(copy.download).toContain(editions[lang].installerTag);
    expect(copy.requirement).toContain(editions[lang].tag);
    expect(copy.script.map(line => [line.who, line.state])).toEqual(other.script.map(line => [line.who, line.state]));
    expect(new Set(copy.script.map(line => line.state))).toEqual(new Set(['listening', 'speaking', 'paused', 'stopped']));
    for (const line of copy.script) {
      expect(['you', 'her']).toContain(line.who);
      expect(Object.keys(copy.states)).toContain(line.state);
      expect(line.text.length).toBeLessThan(140);
      expect(line.note.length).toBeLessThan(80);
    }
    expect(copy.benefits).toHaveLength(6);
    expect(copy.keys).toHaveLength(other.keys.length);
    const text = JSON.stringify(copy);
    for (const fact of ['78 ms', '782 ms', '2.1 GB', 'Smart Turn v3.2', 'Ask Execs', 'Multi-Turn', 'Ctrl+Alt+V']) {
      expect(text).toContain(fact);
    }
    expect(copy.intro).toContain(lang === 'es' ? 'Hablar' : 'Talk');
    expect(text).toContain(lang === 'es' ? 'Guiar' : 'Steer');
    expect(translations[lang].edition.description).toContain(lang === 'es' ? 'Modo de voz' : 'Voice Mode');
  });

  it('animates her real portrait, respects reduced motion and can be paused', () => {
    const component = readFileSync(resolve('src/components/VoiceModeShowcase.tsx'), 'utf8');
    expect(component).toContain('id="voice-mode"');
    expect(component).toContain('aria-labelledby="voice-mode-title"');
    expect(component).toContain('aria-pressed={!playing}');
    expect(component).toContain('prefers-reduced-motion');
    expect(component).toContain('IntersectionObserver');
    expect(component).toContain('href={edition.installerUrl}');
    const portrait = component.match(/'(\/images\/[^']+\.webp)'/)?.[1] ?? '';
    expect(existsSync(resolve(`public${portrait}`))).toBe(true);
    const css = readFileSync(resolve('src/components/VoiceModeShowcase.css'), 'utf8');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(readFileSync(resolve('index.html'), 'utf8')).toContain('Voice Mode');
  });
});
