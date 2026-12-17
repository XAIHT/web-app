import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { HandGIExample, HandGILanguage, HandGIWalkthrough, HandGIWindow } from '@/components/HandGIShowcase';
import { HandGITwoHands, ResizeTour } from '@/components/HandGIResize';
import { LanguageContext } from '@/i18n/context';
import type { Lang } from '@/i18n/editions';
import { handgiCopy } from '@/i18n/handgi';
import { dialogGuide, exampleSigns } from '@/lib/handgi';

function render(lang: Lang, component: ComponentType) {
  return renderToStaticMarkup(createElement(LanguageContext.Provider, {
    value: { lang, setLang: () => {}, toggle: () => {} },
  }, createElement(MemoryRouter, {}, createElement(component))));
}

const labels = {
  en: ['Open hand', 'Peace sign', 'Closed fist', 'Minimize the active window'],
  es: ['Mano abierta', 'Seña de paz', 'Puño cerrado', 'Minimizar la ventana activa'],
};

describe('HandGI visual guide', () => {
  it.each(['en', 'es'] as const)('pairs the default grip with the editor in %s', lang => {
    const copy = handgiCopy[lang].twoHands;
    const tour = render(lang, ResizeTour);
    const recipe = render(lang, HandGITwoHands);
    expect(tour.match(/<button\b/g)).toHaveLength(4);
    for (const step of Object.values(copy.steps)) expect(tour).toContain(step.label);
    expect(tour).toContain(copy.steps.grip.caption);
    expect(recipe).toContain('id="two-hands"');
    expect(recipe.match(/>Present</g)).toHaveLength(2);
    for (const name of ['Front Left Hand Frame', 'Back Right Hand Frame', 'Left lock', 'Right lock', 'Resize window', 'Accept', 'Practice']) {
      expect(recipe).toContain(name);
    }
    for (const html of [tour, recipe]) {
      expect(html).toContain('handgi-resize-grip.webp');
      expect(html).toContain(copy.alt.grip);
      expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
      expect(html).not.toMatch(/<(?:video|canvas|form|input|iframe)\b/);
    }
  });

  it.each(['en', 'es'] as const)('illustrates one three-sign sequence in %s', lang => {
    const html = render(lang, HandGIExample);
    expect(exampleSigns.map(sign => sign.id)).toEqual(['open', 'peace', 'fist']);
    expect(html.match(/<img\b/g)).toHaveLength(3);
    expect(html.match(/<li\b/g)).toHaveLength(3);
    for (const label of labels[lang]) expect(html).toContain(label);
    expect(html).toContain(handgiCopy[lang].photos);
  });

  it.each(['en', 'es'] as const)('keeps the actual Windows labels and bilingual notes in %s', lang => {
    const guide = render(lang, HandGIWalkthrough);
    expect(guide).toContain('id="gesture-studio"');
    expect(dialogGuide.map(d => d.id)).toEqual(['library', 'editor', 'practice', 'saved']);
    for (const { id, src, labels, width, height } of dialogGuide) {
      expect(guide).toContain(src);
      expect(guide).toContain(handgiCopy[lang].dialogs[id].title);
      for (const [label, x, y] of labels) {
        expect(guide).toContain(label);
        expect(x).toBeGreaterThan(0);
        expect(x).toBeLessThan(width);
        expect(y).toBeGreaterThan(0);
        expect(y).toBeLessThan(height);
      }
    }
    for (const term of ['Quick minimize', 'Minimize window', 'Open hand', 'Peace and love', 'Closed fist', 'Indifferent', 'Practice']) {
      expect(guide).toContain(term);
    }
  });

  it.each(['en', 'es'] as const)('distinguishes the app language and keeps all examples static in %s', lang => {
    const description = render(lang, HandGILanguage);
    expect(description).toContain(lang === 'es' ? 'solo está en inglés' : 'only in English');
    expect(description).toContain(lang === 'es' ? 'ediciones en español e inglés' : 'English and Spanish editions');
    for (const component of [HandGIExample, HandGIWindow, HandGIWalkthrough]) {
      expect(render(lang, component)).not.toMatch(/<(?:button|select|video|canvas|form|input|iframe|a)\b/);
    }
  });
});
