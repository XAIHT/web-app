import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import type { HttpBindings } from '@hono/node-server';
import { Hono } from 'hono';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { editions, type Lang } from '@/i18n/editions';
import { pageMeta, sitePageFor, sitePages } from '@/i18n/page-meta';
import { tlachihuaniCopy } from '@/i18n/tlachihuani';
import {
  PREVIEW_IMAGE, previewPicture, registerPagePreviews, renderPagePreview, SITE_ORIGIN,
} from './page-preview';

const shell = readFileSync(resolve('index.html'), 'utf8');
const langs: Lang[] = ['en', 'es'];

/** The content of one tag, as a chat app reads it from the page. */
function tag(html: string, key: string): string | undefined {
  const found = new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)" />`).exec(html);
  return found?.[1];
}

function count(html: string, pattern: RegExp): number {
  return html.match(pattern)?.length ?? 0;
}

function server() {
  const app = new Hono<{ Bindings: HttpBindings }>();
  app.all('/api/*', c => c.json({ error: 'Not Found' }, 404));
  registerPagePreviews(app, { shell: () => shell, origin: SITE_ORIGIN });
  app.notFound(c => c.json({ error: 'Not Found' }, 404));
  return app;
}

describe('page addresses', () => {
  it('lists every route of the app', () => {
    const source = readFileSync(resolve('src/App.tsx'), 'utf8');
    const routes = [...source.matchAll(/<Route path="([^"]+)"/g)].map(match => match[1]).filter(path => path !== '*');
    expect(routes.length).toBeGreaterThan(0);
    expect([...sitePages].sort()).toEqual(routes.sort());
  });

  it('reads an address as the router does', () => {
    expect(sitePageFor('/')).toBe('/');
    expect(sitePageFor('/tlachihuani')).toBe('/tlachihuani');
    expect(sitePageFor('/tlachihuani/')).toBe('/tlachihuani');
    expect(sitePageFor('/Tlachihuani')).toBe('/tlachihuani');
    for (const other of ['/nope', '/tlachihuani/more', '/api/rc/poll', '/images/hero-xaiht.webp', '/og/xaiht.jpg', '']) {
      expect(sitePageFor(other), other).toBeUndefined();
    }
  });

  it('gives the companion page its own title and text', () => {
    for (const lang of langs) {
      expect(pageMeta('/tlachihuani', lang)).toEqual({
        title: `XAIHT | Tlachihuani | ${tlachihuaniCopy[lang].label}`,
        description: tlachihuaniCopy[lang].intro,
      });
      expect(pageMeta('/tlamatini', lang).title).toBe(`XAIHT | Tlamatini | ${editions[lang].label}`);
      expect(pageMeta('/', lang).description).toContain(editions[lang].tag);
    }
  });
});

describe('link preview tags', () => {
  it('writes one title, one description and a full preview into every page', () => {
    for (const page of sitePages) {
      for (const lang of langs) {
        const html = renderPagePreview(shell, { page, lang, origin: SITE_ORIGIN });
        const text = pageMeta(page, lang);
        const picture = previewPicture(page, lang);
        const where = `${page} ${lang}`;

        expect(html, where).toContain(`<html lang="${lang}">`);
        expect(count(html, /<title>/g), where).toBe(1);
        expect(html, where).toContain(`<title>${text.title}</title>`);
        expect(count(html, /<meta name="description"/g), where).toBe(1);
        expect(tag(html, 'description'), where).toBe(text.description);
        expect(tag(html, 'og:title'), where).toBe(text.title);
        expect(tag(html, 'og:description'), where).toBe(text.description);
        expect(tag(html, 'og:type'), where).toBe('website');
        expect(tag(html, 'og:site_name'), where).toBe('XAIHT');
        expect(tag(html, 'og:locale'), where).toBe(lang === 'es' ? 'es_MX' : 'en_US');
        expect(tag(html, 'og:url'), where).toBe(`https://xaiht.org${page}?lang=${lang}`);
        expect(tag(html, 'og:image'), where).toBe(`https://xaiht.org${picture.path}`);
        expect(tag(html, 'og:image:type'), where).toBe('image/jpeg');
        expect(tag(html, 'og:image:width'), where).toBe('1200');
        expect(tag(html, 'og:image:height'), where).toBe('630');
        expect(tag(html, 'og:image:alt'), where).toBe(picture.alt);
        expect(tag(html, 'twitter:card'), where).toBe('summary_large_image');

        // The app itself is untouched.
        expect(html, where).toContain('<div id="root"></div>');
        expect(html, where).toContain('<script type="module" src="/src/main.tsx"></script>');
        expect(html.indexOf('og:image'), where).toBeLessThan(html.indexOf('</head>'));
      }
    }
  });

  it('answers a link without a language in English and keeps its address', () => {
    for (const lang of [undefined, null, '', 'fr']) {
      const html = renderPagePreview(shell, { page: '/tlachihuani', lang, origin: 'https://xaiht.org/' });
      expect(html).toContain('<html lang="en">');
      expect(tag(html, 'og:url')).toBe('https://xaiht.org/tlachihuani');
      expect(tag(html, 'og:title')).toBe(pageMeta('/tlachihuani', 'en').title);
      expect(tag(html, 'og:image')).toBe('https://xaiht.org/og/tlachihuani.jpg');
    }
  });

  it('shows Spanish text for a Spanish link', () => {
    const html = renderPagePreview(shell, { page: '/tlachihuani', lang: 'es', origin: SITE_ORIGIN });
    expect(tag(html, 'og:image')).toBe('https://xaiht.org/og/tlachihuani.jpg');
    expect(tag(html, 'og:image:alt')).toBe(previewPicture('/tlachihuani', 'es').alt);
    expect(previewPicture('/tlachihuani', 'es').alt).not.toBe(previewPicture('/tlachihuani', 'en').alt);
    expect(tag(html, 'og:description')).toBe(tlachihuaniCopy.es.intro);
    expect(tag(html, 'og:locale:alternate')).toBe('en_US');
  });

  it('escapes what it writes', () => {
    const html = renderPagePreview(shell, { page: '/', lang: 'en', origin: 'https://x.test/"><script>alert(1)</script>' });
    expect(html).not.toContain('"><script>alert(1)');
    expect(html).toContain('https://x.test/&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;/og/xaiht.jpg');
    expect(count(html, /<script/g)).toBe(1);
  });

  it('leaves a page without a head alone', () => {
    expect(renderPagePreview('<p>plain</p>', { page: '/', origin: SITE_ORIGIN })).toBe('<p>plain</p>');
  });
});

describe('preview pictures', () => {
  it('ships every picture as a 1200 x 630 JPEG', async () => {
    const used = new Set<string>();
    for (const page of sitePages) {
      for (const lang of langs) used.add(previewPicture(page, lang).path);
    }
    expect(readdirSync(resolve('public/og')).sort()).toEqual([...used].map(path => path.replace('/og/', '')).sort());

    for (const path of used) {
      const file = resolve(`public${path}`);
      const picture = await sharp(file).metadata();
      expect(picture.format, path).toBe('jpeg');
      expect(picture.width, path).toBe(PREVIEW_IMAGE.width);
      expect(picture.height, path).toBe(PREVIEW_IMAGE.height);
      // WhatsApp ignores a picture that is too heavy.
      expect(statSync(file).size, path).toBeLessThan(300_000);
    }
  });
});

describe('page answers', () => {
  it('answers a chat app that does not ask for a web page', async () => {
    const app = server();
    for (const page of sitePages) {
      const response = await app.request(page, { headers: { accept: '*/*' } });
      expect(response.status, page).toBe(200);
      expect(response.headers.get('content-type'), page).toContain('text/html');
      const html = await response.text();
      expect(tag(html, 'og:title'), page).toBe(pageMeta(page, 'en').title);
      expect(tag(html, 'og:url'), page).toBe(`https://xaiht.org${page}`);
    }
  });

  it('answers with no Accept header, a trailing slash, a language and a HEAD request', async () => {
    const app = server();

    const plain = await app.request('/tlachihuani/');
    expect(plain.status).toBe(200);
    expect(tag(await plain.text(), 'og:title')).toBe(pageMeta('/tlachihuani', 'en').title);

    const spanish = await app.request('/tlachihuani?lang=es');
    const html = await spanish.text();
    expect(html).toContain('<html lang="es">');
    expect(tag(html, 'og:url')).toBe('https://xaiht.org/tlachihuani?lang=es');
    expect(tag(html, 'og:description')).toBe(tlachihuaniCopy.es.intro);

    const head = await app.request('/tlamatini', { method: 'HEAD' });
    expect(head.status).toBe(200);
    expect(head.headers.get('content-type')).toContain('text/html');
    expect(await head.text()).toBe('');
  });

  it('leaves every other address as it was', async () => {
    const app = server();
    for (const other of ['/nope', '/tlachihuani/more', '/api/rc/poll?wait=0', '/wp-login.php']) {
      const response = await app.request(other);
      expect(response.status, other).toBe(404);
      expect(await response.json(), other).toEqual({ error: 'Not Found' });
    }
    expect((await app.request('/tlachihuani', { method: 'POST' })).status).toBe(404);
  });
});
