# XAIHT — Created by Angela López Mendoza · @angelahack1
"""Visible Chrome check for the static HandGI walkthrough. Build the website first.

Run with Tlamatini's bundled Python from the visible development console. Inspect
browser-waiting.png in the printed output folder, then create browser.confirmed.
--serve keeps the anonymous local preview available for interactive review.
"""
from __future__ import annotations

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
import sys
import threading
import time
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(os.environ.get('TLAMATINI_SOURCE', ROOT.parent / 'Tlamatini'))
PUBLIC = ROOT / 'dist/public'
CHROME = Path(r'C:\Program Files\Google\Chrome\Application\chrome.exe')
sys.path.insert(0, str(SOURCE / 'scripts'))
from check_python_quality import require_visible_console
from playwright.sync_api import expect, sync_playwright
import panel_search_title_visible as photos
from prompt_flow_connections_visible import require_browser_foreground as front


class Site(SimpleHTTPRequestHandler):
    def do_GET(self):
        if urlsplit(self.path).path in ('/', '/tlachihuani', '/tlamatini'):
            self.path = '/index.html'
        super().do_GET()

    def log_message(self, *args):
        pass

    def handle(self):
        try:
            super().handle()
        except (ConnectionError, OSError):
            pass


def open_chrome(out, url, *, headless=False):
    if headless:
        raise ValueError('Only visible Chrome is supported.')
    require_visible_console()
    profile = out / ('chrome-' + str(time.time_ns()))
    (profile / 'Default').mkdir(parents=True)
    (profile / 'Default/Preferences').write_text(json.dumps({
        'translate': {'enabled': False}, 'credentials_enable_service': False,
        'profile': {'password_manager_enabled': False},
    }), encoding='utf-8')
    chrome = subprocess.Popen([
        str(CHROME), '--user-data-dir=' + str(profile), '--remote-debugging-port=0',
        '--remote-debugging-address=127.0.0.1', '--no-first-run', '--no-default-browser-check',
        '--disable-sync', '--disable-extensions', '--disable-background-networking',
        '--disable-features=Translate', '--window-size=1510,1060',
        '--force-device-scale-factor=1', '--new-window', url,
    ])
    for _ in range(100):
        try:
            port = (profile / 'DevToolsActivePort').read_text().splitlines()[0]
            return 'http://127.0.0.1:' + port
        except (IndexError, OSError):
            if chrome.poll() is not None:
                break
            time.sleep(.25)
    raise RuntimeError('Could not connect to the visible Chrome window.')


def capture(page, out, name, selector=None):
    front(page)
    if selector:
        section = page.locator(selector)
        section.evaluate("e => e.scrollIntoView({block: 'start', behavior: 'instant'})")
        if selector.startswith('[data-window'):
            page.evaluate("window.scrollBy({top:-78, behavior:'instant'})")
        page.wait_for_timeout(300)
        section.screenshot(path=out / (name + '.png'))
    else:
        page.screenshot(path=out / (name + '.png'))
    print('Captured', name, flush=True)


def check_layout(page, lang, width):
    page.set_viewport_size({'width': width, 'height': 920})
    page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
    page.wait_for_timeout(380)
    issues = page.evaluate("""() => {
      const bad = [];
      const nodes = document.querySelectorAll('.hg-heading, .hg-mast a, .hg-portraits img, .hg-portraits li > span, .hg-frame, .hg-dialog dd, .hg-dialog dt, .hg-language, .hg-credit');
      for (const node of nodes) {
        const box = node.getBoundingClientRect();
        if (box.left < -1 || box.right > innerWidth + 1 || box.width <= 0 || node.scrollWidth > node.clientWidth + 1) bad.push(node.className || node.tagName);
      }
      for (const arrow of document.querySelectorAll('.hg-arrow')) {
        const box = arrow.getBoundingClientRect();
        const before = arrow.parentElement.querySelector('img').getBoundingClientRect();
        const after = arrow.parentElement.nextElementSibling.querySelector('img').getBoundingClientRect();
        if (box.left < before.right || box.right > after.left) bad.push('arrow overlaps a sign');
      }
      for (const pin of document.querySelectorAll('.hg-pin')) {
        const a = pin.getBoundingClientRect(), b = pin.parentElement.getBoundingClientRect();
        if (a.left < b.left || a.right > b.right || a.top < b.top || a.bottom > b.bottom) bad.push('callout');
      }
      if (document.documentElement.scrollWidth > innerWidth) bad.push('page overflow');
      return bad;
    }""")
    assert not issues, (width, lang, issues)
    print('Layout passed', lang, width, flush=True)


def check(page, origin, out, lang):
    front(page)
    page.set_viewport_size({'width': 1440, 'height': 930})
    url = origin + '/tlachihuani?lang=' + lang
    page.goto(origin + '/tlamatini?lang=' + lang, wait_until='domcontentloaded')
    expect(page.locator('#agents code')).to_have_count(93)
    agents = page.locator('#agents code').all_text_contents()
    assert {'Unrealer', 'Blenderer', 'STM32er', 'ESP32er', 'Talker', 'Whisperer'} <= set(agents)
    assert page.locator('#agents code').evaluate_all(
        "list => list.every(el => el.nextElementSibling?.textContent.trim().length > 0)")
    for width in (390, 1440):
        front(page)
        page.set_viewport_size({'width': width, 'height': 930})
        page.wait_for_timeout(450)
        assert page.evaluate("""() => {
          const blocks = document.querySelectorAll('#agents .xaiht-card, #features .xaiht-card');
          return [...blocks].every(e => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1);
        }"""), (lang, width, 'card overflow')
    print('Tlamatini agent names, descriptions and card dimensions passed', lang, flush=True)
    page.goto(origin + '/?lang=' + lang, wait_until='domcontentloaded')
    promote = page.locator('.xt-teaser')
    expect(promote).to_contain_text('HandGI')
    showcase = page.locator('#tlachihuani')
    expect(showcase.locator('.hg-home-window img')).to_have_count(1)
    expect(showcase.locator('.xt-feature').first).to_contain_text('HandGI')
    expect(showcase.locator('button,select,video,input,canvas')).to_have_count(0)
    showcase.locator('.hg-home-window img').scroll_into_view_if_needed()
    page.wait_for_function("document.querySelector('.hg-home-window img').naturalWidth > 0")
    capture(page, out, lang + '-home', '#tlachihuani')
    promote.locator('a').click()
    page.wait_for_url(url)
    expect(page.locator('#xt-page-title')).to_have_text('HandGI')
    page.wait_for_timeout(1300)
    assert 'HandGI' in page.title()
    assert 'HandGI' in page.locator('meta[name="description"]').get_attribute('content')
    expect(page.locator('.xt-feature')).to_have_count(5)
    expect(page.locator('.xt-connection')).to_be_visible()
    expect(page.locator('.hg-mast .xaiht-btn')).to_have_attribute(
        'href', 'https://github.com/XAIHT/Tlachihuani/releases')
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    page.wait_for_function("Array.from(document.querySelectorAll('.hg-hero img')).every(i=>i.naturalWidth>0)")
    expect(page.locator('.hg-hero, .hg-walk').locator('button, select, video, input, canvas, iframe, form')).to_have_count(0)
    expected = ['Open hand', 'Peace sign', 'Closed fist'] if lang == 'en' else ['Mano abierta', 'Seña de paz', 'Puño cerrado']
    expect(page.locator('.hg-portraits li')).to_contain_text(expected)
    expect(page.locator('.hg-language')).to_contain_text('only in English' if lang == 'en' else 'solo está en inglés')
    expect(page.locator('.hg-portraits img')).to_have_count(3)
    expect(page.locator('.hg-dialog')).to_have_count(4)
    photos.photograph(lang + '-desktop')
    capture(page, out, lang + '-hero')
    for dialog in ('library', 'editor', 'practice', 'saved'):
        front(page)
        selector = '[data-window="' + dialog + '"]'
        article = page.locator(selector)
        article.scroll_into_view_if_needed()
        article.locator('img').evaluate('img => img.decode()')
        expect(article.locator('img')).to_have_attribute('src', '/images/tlachihuani/handgi-window-' + dialog + '.webp')
        assert article.locator('dt').count() == article.locator('.hg-pin').count() >= 2
        capture(page, out, lang + '-' + dialog, selector)
    page.locator('.edition-switch-option[data-active=false]').first.click()
    expect(page.locator('html')).to_have_attribute('lang', 'es' if lang == 'en' else 'en')
    expect(page.locator('.hg-language')).to_contain_text('solo está en inglés' if lang == 'en' else 'only in English')
    page.locator('.edition-switch-option[data-active=false]').first.click()
    expect(page.locator('html')).to_have_attribute('lang', lang)
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    page.locator('.hg-mast .xt-text-link').click()
    page.wait_for_function("location.hash === '#setup'")
    page.wait_for_timeout(1400)
    assert 64 <= page.locator('#setup').bounding_box()['y'] <= 110
    page.goto(url + '#gesture-studio', wait_until='domcontentloaded')
    page.wait_for_timeout(1200)
    assert 64 <= page.locator('#gesture-studio').bounding_box()['y'] <= 110
    for width in (320, 390, 768, 1024, 1280, 1440):
        front(page)
        check_layout(page, lang, width)
        if width == 390:
            capture(page, out, lang + '-phone')
            menu = page.locator('.site-menu-button')
            menu.click()
            expect(menu).to_have_attribute('aria-expanded', 'true')
            page.keyboard.press('Escape')
            expect(menu).to_be_focused()
            capture(page, out, lang + '-phone-editor', '[data-window="editor"]')
    page.goto(url, wait_until='domcontentloaded')
    page.reload(wait_until='domcontentloaded')
    expect(page.locator('html')).to_have_attribute('lang', lang)
    page.wait_for_timeout(600)
    page.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    front(page)
    print('Passed', url, flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=0)
    parser.add_argument('--output', type=Path, default=ROOT / '.cache/handgi-visible')
    parser.add_argument('--serve', action='store_true')
    args = parser.parse_args()
    require_visible_console()
    if not (PUBLIC / 'index.html').is_file():
        raise RuntimeError('Build the website first.')
    out = args.output.resolve()
    if out.is_relative_to(Path.home()):
        raise ValueError('Keep development output outside Windows profiles.')
    out.mkdir(parents=True, exist_ok=True)
    for key in ('TEMP', 'TMP', 'TMPDIR', 'TLAMATINI_TEMP'):
        os.environ[key] = str(out)
    photos.OUT = out
    handler = partial(Site, directory=str(PUBLIC))
    with ThreadingHTTPServer(('127.0.0.1', args.port), handler) as server:
        origin = 'http://127.0.0.1:' + str(server.server_port)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        print('Preview', origin, 'output', out, flush=True)
        endpoint = open_chrome(out, origin + '/tlachihuani?lang=en', headless=False)
        errors = []
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.connect_over_cdp(endpoint)
                context = browser.contexts[0]
                first = context.pages[0]
                first.bring_to_front()
                first.wait_for_timeout(1800)
                front(first)
                photos.visibility_gate('browser', first)
                front(first)
                # Detect unexpected requests without touching hardware or granting permissions.
                context.add_init_script("""if (navigator.mediaDevices) {
                    navigator.mediaDevices.getUserMedia = () => {
                        console.error('Unexpected camera request');
                        throw new Error('Unexpected camera request');
                    };
                }""")
                for lang in ('en', 'es'):
                    page = first if lang == 'en' else context.new_page()
                    page.bring_to_front()
                    page.set_default_timeout(9000)
                    page.on('pageerror', lambda exc: errors.append(str(exc)))
                    page.on('console', lambda msg: errors.append(msg.text) if msg.text == 'Unexpected camera request' else None)
                    try:
                        check(page, origin, out, lang)
                    except Exception:
                        page.screenshot(path=out / (lang + '-failure.png'))
                        raise
                assert not errors, errors
                first.bring_to_front()
                first.wait_for_timeout(500)
                front(first)
                photos.photograph('final-desktop')
                print('HANDGI PASS — both languages, six viewport widths. Chrome retained.', flush=True)
            if args.serve:
                print('Local preview ready', origin + '/tlachihuani?lang=en',
                      origin + '/tlachihuani?lang=es', flush=True)
                print('Press Ctrl+C to end the local preview.', flush=True)
                try:
                    while not (out / 'stop-preview').exists():
                        time.sleep(1)
                except KeyboardInterrupt:
                    pass
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
