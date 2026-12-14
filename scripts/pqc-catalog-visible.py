# XAIHT — Created by Angela López Mendoza · @angelahack1
"""Check the built site in visible Chrome, with Tlamatini's foreground and Shoter checks.

Run npm run build, then this file with Tlamatini's bundled Python. The default
sibling checkout can be overridden with TLAMATINI_SOURCE. Only serve dist/public
on loopback. Desktop screenshots and the live report stay in .cache.
Pass --serve to leave both language previews available until the window closes.
"""
from __future__ import annotations

import argparse
import functools
import html
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import re
from pathlib import Path
import sys
import threading
import time
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(os.environ.get('TLAMATINI_SOURCE', ROOT.parent / 'Tlamatini'))
PUBLIC = ROOT / 'dist' / 'public'
OUT = ROOT / '.cache' / 'pqc-visible'
sys.path.insert(0, str(SOURCE / 'scripts'))
from check_python_quality import require_visible_console
from playwright.sync_api import expect, sync_playwright
import panel_search_title_visible as visible
from prompt_flow_connections_visible import require_browser_foreground

NEW = ('KyberKeyGen', 'KyberEncryptor', 'KyberDecryptor',
       'KyberSigner', 'KyberVerifSign', 'KyberCertIssuer')
OLD = ('LegacyBufferKeys', 'Kyber-Cipher', 'Kyber-DeCipher')


class Site(SimpleHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path in ('/', '/tlamatini', '/launch'):
            self.path = '/index.html'
        super().do_GET()

    def log_message(self, fmt, *args):
        pass

    def handle(self):
        try:
            super().handle()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass  # Chrome can close media requests while switching pages.


def report(rows, status):
    data = {'status': status, 'checks': rows}
    (OUT / 'results.json').write_text(json.dumps(data, indent=2), encoding='utf-8')
    links = ''.join(f'<li><a href="{r["photo"]}">{r["name"]}</a></li>' for r in rows)
    (OUT / 'SUMMARY.html').write_text(
        '<!doctype html><html lang="en"><meta charset="utf-8"><title>Website QA</title>'
        '<h1>Tlamatini · Local catalog</h1><p>' + html.escape(status) + '</p><ol>' + links + '</ol></html>',
        encoding='utf-8')



def check_home_preview(page, lang, name):
    panel = page.locator('#overview #kyber-preview')
    panel.evaluate("e => e.scrollIntoView({behavior:'instant', block:'center'})")
    require_browser_foreground(page)
    expect(panel.locator('h2')).to_have_text('Post-quantum file protection' if lang == 'en'
                                             else 'Protección poscuántica de archivos')
    expect(panel.locator('.kyber-tasks h3')).to_have_count(3)
    expect(panel.locator('code')).to_have_count(0)
    expect(panel.locator('.kyber-guidance')).to_have_count(0)
    toggle = panel.get_by_role('button')
    expect(toggle).to_have_attribute('aria-expanded', 'false')
    page.screenshot(path=OUT / (name + '-preview.png'))
    toggle.focus()
    toggle.press('Enter')
    expect(toggle).to_have_attribute('aria-expanded', 'true')
    assert panel.locator('code').all_text_contents() == [NEW[0], NEW[5], *NEW[1:5]]
    expect(panel.locator('.kyber-guidance a')).to_have_count(2)
    assert panel.evaluate("""e => document.documentElement.scrollWidth <= innerWidth + 1 &&
        [e, ...e.querySelectorAll('section,code,p,a,button')].every(el =>
            !el.clientWidth || el.scrollWidth <= el.clientWidth + 2)""")
    if panel.bounding_box()['height'] <= page.viewport_size['height']:
        panel.evaluate("e => e.scrollIntoView({behavior:'instant', block:'center'})")
        panel.screenshot(path=OUT / (name + '-expanded.png'))
    else:
        page.screenshot(path=OUT / (name + '-expanded.png'))
    toggle.click()
    expect(toggle).to_have_attribute('aria-expanded', 'false')
    expect(panel.locator('code')).to_have_count(0)


def check_feature(page, origin, lang, width, route, name):
    """Follow both public entry points, with the selected language intact."""
    if route == '/':
        check_home_preview(page, lang, name)
    link = page.locator('.kyber-link')
    path = '/tlamatini?lang=' + lang + '#kyber'
    expect(link).to_have_attribute('href', path)
    link.evaluate("e => e.scrollIntoView({behavior:'instant', block:'center'})")
    page.wait_for_timeout(1200 if route == '/' else 350)
    require_browser_foreground(page)
    expect(link).to_be_in_viewport()
    page.screenshot(path=OUT / (name + '-link.png'))
    link.click()
    page.wait_for_url(origin + path)
    panel = page.locator('#kyber')
    expect(panel.locator('h3')).to_have_text('Post-quantum file protection' if lang == 'en'
                                             else 'Protección poscuántica de archivos')
    expect(panel.locator('.kyber-tasks section')).to_have_count(3)
    assert panel.locator('code').all_text_contents() == [NEW[0], NEW[5], *NEW[1:5]]
    for site in ('nsa', 'nist'):
        expect(panel.locator(f'a[href^="https://www.{site}.gov/"]')).to_be_visible()
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(1150)
    require_browser_foreground(page)
    assert panel.locator('img').evaluate('e => e.naturalWidth > 0')
    bounds = panel.evaluate("""e => {
        const box = e.getBoundingClientRect();
        const nav = document.querySelector('.site-navigation').getBoundingClientRect();
        const bad = Array.from(e.querySelectorAll('h3,h4,p,a,code,strong,section,footer')).filter(el => {
            const r = el.getBoundingClientRect();
            return r.left < box.left || r.right > box.right + 1 || el.scrollWidth > el.clientWidth + 1;
        });
        return [box.top, nav.bottom, bad.map(el => el.innerText)];
    }""")
    assert bounds[1] - 1 <= bounds[0] <= bounds[1] + 60 and not bounds[2], bounds
    if route == '/tlamatini':
        # Capture the whole feature at the same width, without resizing a full-page
        # screenshot around the site's viewport-dependent sections.
        viewport = page.viewport_size
        height = int(panel.bounding_box()['height']) + 130
        if height > viewport['height']:
            page.set_viewport_size({'width': width, 'height': height})
            page.wait_for_timeout(350)
            panel.evaluate("e => e.scrollIntoView({behavior:'instant'})")
        panel.screenshot(path=OUT / (name + '-feature.png'))
        if height > viewport['height']:
            page.set_viewport_size(viewport)
            page.wait_for_timeout(350)
            panel.evaluate("e => e.scrollIntoView({behavior:'instant'})")
    print('Kyber shortcut and layout passed', name, bounds, flush=True)


def verify(page, origin, lang, width, route, rows, catalog):
    require_browser_foreground(page)
    page.set_viewport_size({'width': width, 'height': 840})
    page.goto(origin + route + '?lang=' + lang, wait_until='domcontentloaded')
    expect(page.locator('html')).to_have_attribute('lang', lang)
    if route == '/tlamatini':
        focus = page.locator('#kyber h3')
        expect(page.locator('#agents code')).to_have_count(93)
    elif route == '/launch':
        focus = page.locator('.launch-proof')
        expect(focus.locator('strong')).to_have_text(['93', '117', '29', catalog['version']])
    else:
        focus = page.locator('.xaiht-card .font-extrabold').filter(has_text='93').first
    expect(focus).to_be_attached()
    focus.evaluate("e => e.scrollIntoView({behavior:'instant', block:'center'})")
    page.evaluate('() => document.fonts.ready')
    page.wait_for_timeout(1800)
    require_browser_foreground(page)
    name = f'{lang}-{width}-{route.strip("/") or "home"}'
    if route == '/tlamatini':
        check_feature(page, origin, lang, width, route, name)
    visible.photograph(name)
    result = page.evaluate("""() => {
        const root = document.documentElement;
        const cards = [...document.querySelectorAll('#features .xaiht-card,#agents .xaiht-card,#kyber')];
        const clipped = cards.filter(c => c.scrollWidth > c.clientWidth + 2 ||
            c.scrollHeight > c.clientHeight + 2).map(c => c.innerText.slice(0,60));
        const items = [...document.querySelectorAll('#agents code')].map(code => {
            const desc = code.nextElementSibling;
            const box = code.closest('.xaiht-card, .kyber-tasks section').getBoundingClientRect();
            const a = code.getBoundingClientRect(), b = desc.getBoundingClientRect();
            const overlap = code.closest('#kyber') ? a.bottom > b.top + 1 : a.right > b.left + 1;
            if (!desc.innerText.trim() || overlap || b.right > box.right + 1 ||
                a.right > box.right + 1 || b.bottom > box.bottom + 1 || desc.scrollWidth > desc.clientWidth + 1)
                clipped.push(code.innerText);
            return code.innerText;
        });
        return {width: innerWidth, overflow: root.scrollWidth - root.clientWidth, clipped, items};
    }""")
    print(name, result['width'], result['overflow'], result['clipped'], len(result['items']), flush=True)
    assert result['width'] == width and result['overflow'] <= 1 and not result['clipped'], result
    expect(focus).to_be_in_viewport()
    if route == '/tlamatini':
        names = result['items']
        assert len(set(names)) == 93
        assert all(names.count(n) == 1 for n in NEW + OLD)
        assert 'Kyber-KeyGen' not in names
        assert names == catalog.setdefault('names', names)
        expect(page.locator('#kyber')).to_have_css('opacity', '1')
        expect(page.locator('#agents .xaiht-card').first).to_have_css('opacity', '1')
        text = page.locator('body').inner_text()
        for term in ['ML-DSA-87', 'ML-KEM-1024', 'AES-256-GCM', 'X.509', 'Unreal Engine',
                     'Blender', 'STM32er', 'ESP32er', 'Talker', 'Whisperer']:
            assert term in text, term
        assert ('understands audio' if lang == 'en' else 'entiende el audio') in text
    if route == '/':
        check_feature(page, origin, lang, width, route, name)
        visible.photograph(name + '-shortcut')
    rows.append({'name': name, 'photo': name + '.png', 'width': width,
                 'agents': len(result['items']), 'overflow': result['overflow']})
    report(rows, 'Running')


def main():
    require_visible_console()
    parser = argparse.ArgumentParser()
    parser.add_argument('--serve', action='store_true')
    args = parser.parse_args()
    if not (PUBLIC / 'index.html').is_file():
        raise RuntimeError('Build the local website first.')
    OUT.mkdir(parents=True, exist_ok=True)
    visible.OUT = OUT
    for key in ('TEMP', 'TMP', 'TMPDIR', 'TLAMATINI_TEMP'):
        os.environ[key] = str(OUT)
    rows, errors = [], []
    report(rows, 'Starting')
    handler = functools.partial(Site, directory=str(PUBLIC))
    editions = (ROOT / 'src/i18n/editions.ts').read_text(encoding='utf-8')
    version = 'v' + re.search(r"LATEST_RELEASE\s*=\s*'([\d.]+)'", editions)[1]
    catalog = {'version': version}
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        origin = 'http://127.0.0.1:' + str(server.server_port)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as playwright:
                context = playwright.chromium.launch_persistent_context(
                    str(OUT / ('chrome-' + str(time.time_ns()))), channel='chrome',
                    headless=False, chromium_sandbox=True, viewport={'width': 1400, 'height': 840},
                    args=['--disable-features=Translate', '--window-size=1510,1060',
                          '--force-device-scale-factor=1'])
                page = context.pages[0]
                page.on('pageerror', lambda exc: errors.append(str(exc)))
                page.goto(origin + '/tlamatini?lang=en', wait_until='domcontentloaded')
                page.bring_to_front()
                page.wait_for_timeout(1800)
                require_browser_foreground(page)
                visible.visibility_gate('browser', page)
                # A direct link and a language switch should keep the heading in view.
                for width, lang, other in [(768, 'es', 'en'), (1024, 'en', 'es')]:
                    require_browser_foreground(page)
                    page.set_viewport_size({'width': width, 'height': 900})
                    page.goto(origin + '/tlamatini?lang=' + lang + '#kyber', wait_until='domcontentloaded')
                    for current in (lang, other):
                        if current == other:
                            page.locator(f'.site-navigation .edition-switch-option:has(input[value="{other}"])').click()
                        page.wait_for_url(origin + '/tlamatini?lang=' + current + '#kyber')
                        expect(page.locator('html')).to_have_attribute('lang', current)
                        page.evaluate("document.fonts.ready")
                        page.wait_for_timeout(900)
                        require_browser_foreground(page)
                        visible.photograph(f'{current}-{width}-direct')
                        expect(page.locator('#kyber h3')).to_be_in_viewport()
                        assert page.locator('#kyber').evaluate("""e =>
                            e.getBoundingClientRect().top >= document.querySelector('nav').getBoundingClientRect().bottom - 1
                            && e.scrollWidth <= e.clientWidth + 1""")
                        print('Direct link' if current == lang else 'Language switch', current, width, flush=True)
                for lang in ('en', 'es'):
                    for width in (1400, 390):
                        for route in ('/tlamatini', '/launch', '/'):
                            verify(page, origin, lang, width, route, rows, catalog)
                assert not errors, errors
                assert len(rows) == 12
                report(rows, 'Passed')
                print('PASS: 12 checks in real Chrome, 93 unique agents per catalog', flush=True)
                if args.serve:
                    page.set_viewport_size({'width': 1400, 'height': 840})
                    for lang in ('es', 'en'):
                        tab = page if lang == 'es' else context.new_page()
                        tab.bring_to_front()
                        url = origin + '/tlamatini?lang=' + lang + '#kyber'
                        tab.goto(url, wait_until='domcontentloaded')
                        expect(tab.locator('#kyber h3')).to_be_in_viewport()
                        print('Preview', url, flush=True)
                    print('Close the preview window to stop the server.', flush=True)
                    try:
                        context.wait_for_event('close', timeout=0)
                    except KeyboardInterrupt:
                        context.close()
                    return
                context.close()
        except Exception as exc:
            report(rows, 'Failed: ' + str(exc))
            raise
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
