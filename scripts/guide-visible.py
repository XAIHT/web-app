# XAIHT — Created by Angela López Mendoza · @angelahack1
"""Visible check of the phone tutor (/guide) with a pretend PC.

Start rc-multiuser-server.ts first. Headed Chrome walks the real page and the
real routers from the first step to the last, while this script answers as XT
would. Photos of the whole desktop are taken by Tlamatini's Shoter. Google
sign-in, XT, Tlamatini and a real phone are outside this check.
"""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import threading
import time
import urllib.error
import urllib.request

from playwright.sync_api import expect, sync_playwright

SERVICE = Path(r"C:\Development\XAIHT\repo\Tlachihuani\tests\integration")
PYTHON = Path(r"C:\Development\XAIHT\Tlamatini\python\python.exe")
ANDROID = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36"


class PretendPc(threading.Thread):
    """Polls and answers accounts.list as XT does; `state` chooses the answer."""

    def __init__(self, base, key, host="GUIDE-QA-PC"):
        super().__init__(daemon=True)
        self.base, self.host, self.state, self.running = base, host, "server-off", True
        self.headers = {"Authorization": "Bearer " + key, "X-Tlachihuani-Computer": host,
                        "X-Tlachihuani-Version": "1.13.0", "X-Tlachihuani-Command-Protocol": "1", "Content-Type": "application/json"}
        self.waiting, self.refused = [], None

    def call(self, path, body=None):
        request = urllib.request.Request(self.base + path, headers=self.headers, data=None if body is None else json.dumps(body).encode())
        with urllib.request.urlopen(request, timeout=20) as response:
            return json.load(response)

    def answer(self):
        still = []
        for command, sequence in self.waiting:
            off = self.state == "server-off"
            accounts = [] if self.state == "none" else [{"id": "a" * 32, "display_name": "qa", "edition": "english",
                                                         "application_state": "ready" if self.state == "ready" else "offline"}]
            self.call("/api/rc/result", {"id": command["id"], "request_id": command["payload"]["request_id"], "delivery_id": command["delivery_id"],
                "sequence": sequence + 1, "status": "running" if off else "completed", "ok": True,
                "result": {"relay_state": "reconnecting"} if off else {"accounts": accounts}})
            if off:
                still.append((command, sequence + 1))
        self.waiting = still

    def run(self):
        while self.running:
            try:
                self.waiting += [(command, 0) for command in self.call("/api/rc/poll?wait=1")["commands"]]
                self.answer()
            except urllib.error.HTTPError as error:
                self.refused = error.code
                if error.code in (401, 403):
                    return


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:8097")
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    if not re.fullmatch(r"http://127\.0\.0\.1:\d+", args.base):
        parser.error("Use the isolated loopback server.")
    with urllib.request.urlopen(args.base + "/__qa/health", timeout=5) as response:
        if json.load(response).get("database") != "memory":
            raise SystemExit("Refusing: this is not the isolated test server.")
    output = args.output.resolve()
    output.mkdir(parents=True)
    scratch = output / "scratch"
    scratch.mkdir()
    env = {**os.environ, "PYTHONDONTWRITEBYTECODE": "1", **{name: str(scratch) for name in ("TEMP", "TMP", "TLAMATINI_TEMP")}}
    results, errors = [], []

    def check(label, passed, detail=None):
        results.append({"label": label, "passed": bool(passed), "detail": detail})
        print(("PASS " if passed else "FAIL ") + label, flush=True)
        if not passed:
            raise AssertionError(f"{label}: {detail}")

    def photo(page, name):
        page.bring_to_front()
        page.wait_for_timeout(300)
        done = subprocess.run([str(PYTHON), "-B", str(SERVICE / "rc_shoter_photo.py"), str(output), name + ".png"], env=env, timeout=40)
        check(f"Shoter photo {name}", done.returncode == 0 and (output / (name + ".png")).is_file())

    def fits(page, label):
        wide = page.evaluate("[document.documentElement.scrollWidth, innerWidth]")
        check(label + " fits the screen", wide[0] <= wide[1] + 1, wide)

    def at(page, step, seconds=12):
        expect(page.get_by_test_id("guide-step")).to_have_text(step, timeout=seconds * 1000)
        check("Tutor shows: " + step, page.locator(".guide-card h1").count() == 1)

    def did(page):
        page.get_by_test_id("guide-did").click()

    def persona(page, name, path="/guide", lang="en"):
        page.context.request.get(f"{args.base}/__qa/persona/{name}?lang={lang}")
        page.goto(f"{args.base}{path}?lang={lang}")

    pc = None
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(channel="chrome", headless=False, args=["--window-size=1360,1000", "--window-position=40,20"])
            context = browser.new_context(viewport={"width": 1280, "height": 860})
            # The key stays inside the test page: Angela's clipboard is not touched.
            context.add_init_script("Object.defineProperty(navigator, 'clipboard', {value: {writeText: async text => { window.copiedKey = text; }}})")
            page = context.new_page()
            page.on("pageerror", lambda error: errors.append(str(error)))

            page.goto(args.base + "/?lang=en")
            page.wait_for_timeout(800)
            check("A visitor sees no tutor button and no banner", page.get_by_test_id("nav-guide").count() + page.get_by_test_id("tutor-banner").count() == 0)
            page.goto(args.base + "/guide?lang=en")
            page.wait_for_url(re.compile("/login"))
            check("A visitor is sent to sign in", page.get_by_test_id("guide").count() == 0)

            persona(page, "alice")
            page.get_by_role("button", name="Ask for permission").click()
            expect(page.get_by_role("heading", name="I asked for you. Now we wait.")).to_be_visible()
            check("Permission is one button", True)
            photo(page, "01-asked")
            persona(page, "admin", "/tlamatini-rc")
            page.get_by_role("button", name="Manage remote access", exact=True).click()
            page.locator("#rc-admin-content li").filter(has_text="alice@qa.example.test").get_by_role("button", name="Approve", exact=True).click()
            expect(page.locator("#rc-admin-content li").filter(has_text="alice@qa.example.test")).to_contain_text("Approved")

            persona(page, "alice", "/")
            expect(page.get_by_test_id("nav-guide")).to_be_visible()
            for width in (1280, 1440, 1600):
                for lang in ("en", "es"):
                    page.set_viewport_size({"width": width, "height": 860})
                    page.goto(f"{args.base}/?lang={lang}")
                    expect(page.get_by_test_id("nav-guide")).to_be_visible()
                    row = page.locator(".site-navigation-row").evaluate("row => [row.scrollWidth, row.clientWidth, row.clientHeight]")
                    check(f"The signed-in bar fits at {width} in {lang}", row[0] <= row[1] and row[2] <= 72, row)
            page.set_viewport_size({"width": 1280, "height": 860})
            page.goto(args.base + "/?lang=en")
            page.locator(".site-menu-button").click()
            expect(page.locator("#site-mobile-menu").get_by_text("Tlamatini-RC")).to_be_visible()
            check("The menu opens at 1280", True)
            page.locator(".site-menu-button").click()
            page.get_by_test_id("tutor-banner").scroll_into_view_if_needed()
            photo(page, "02-home-banner")
            page.get_by_test_id("tutor-banner").click()
            at(page, "programs")
            photo(page, "03-programs")
            page.get_by_role("button", name="Yes, I have both").click()
            for step in ("xt", "services", "server", "account"):
                at(page, step)
                if step == "xt":
                    page.locator("button.guide-picture").click()
                    expect(page.locator(".guide-hint")).to_be_visible()
                    check("Touching the picture explains that it is only a picture", True)
                    photo(page, "04-xt")
                    button = page.get_by_test_id("guide-did").bounding_box()
                    page.wait_for_timeout(5200)
                    button = page.get_by_test_id("guide-did").bounding_box()
                    check("The green button is seen without scrolling", button["y"] + button["height"] <= 860, button)
                if step == "server":
                    page.get_by_role("button", name="I don’t see that window").click()
                    at(page, "xt"); did(page); at(page, "services"); did(page); at(page, "server")
                    photo(page, "05-server")
                did(page)
            at(page, "key")
            page.get_by_role("button", name="Make my key").click()
            at(page, "copy")
            page.get_by_role("button", name="Copy", exact=True).click()
            key = page.evaluate("window.copiedKey")
            check("The key was copied and is never drawn", key.startswith("xrc_") and key not in page.locator("body").inner_text())
            for step in ("link", "connect"):
                at(page, step); did(page)
            at(page, "paste")
            photo(page, "06-paste")

            pc = PretendPc(args.base, key)
            pc.start()
            at(page, "runtime", 25)
            check("The tutor noticed the PC and that Remote-Controller is off", True)
            did(page); at(page, "server")
            pc.state = "none"
            at(page, "link", 25); did(page); at(page, "accounts"); did(page); at(page, "tick")
            photo(page, "07-tick")
            pc.state = "sleeping"
            at(page, "open", 25)
            pc.state = "ready"
            at(page, "done", 25)
            photo(page, "08-done")
            page.locator("a.guide-yellow").click()
            expect(page.locator("#chat-account")).to_have_value("a" * 32, timeout=15000)
            check("The chat opens with the PC and the only account already chosen", True)
            photo(page, "09-chat")

            # The same PC connects again with a new key: the old one disappears by itself.
            fresh = page.evaluate("""async () => (await (await fetch('/api/trpc/rc.addComputer?batch=1', {method: 'POST',
                headers: {'content-type': 'application/json'}, body: JSON.stringify({0: {json: {name: 'New key'}}})})).json())[0].result.data.json.key""")
            pc.running = False; pc.join(5)
            pc = PretendPc(args.base, fresh); pc.state = "ready"; pc.start()
            expect(page.get_by_test_id("rc-computers")).to_contain_text("New key", timeout=15000)
            expect(page.get_by_test_id("rc-computers")).not_to_contain_text("My PC", timeout=15000)
            check("The replaced connection erased itself", page.get_by_test_id("rc-computers").locator("li").count() == 1)

            # An unfinished key is old data the person may erase with one yes.
            page.evaluate("""async () => { await fetch('/api/trpc/rc.addComputer?batch=1', {method: 'POST',
                headers: {'content-type': 'application/json'}, body: JSON.stringify({0: {json: {name: 'Never used'}}})}) }""")
            persona(page, "alice", lang="es")
            at(page, "done", 25)
            old = page.get_by_test_id("guide-old")
            expect(old).to_contain_text("Never used")
            old.scroll_into_view_if_needed()
            old.get_by_role("button", name="Borrar las viejas").click()
            photo(page, "10-es-old")
            old.get_by_role("button", name="Sí, bórralas").click()
            expect(old).to_have_count(0)
            check("Old PCs are erased only after a yes, in Spanish", True)
            page.goto(args.base + "/tlamatini-rc?lang=es")
            expect(page.get_by_test_id("rc-computers").locator("li")).to_have_count(1)
            check("The PC in use was kept", "New key" in page.get_by_test_id("rc-computers").inner_text())

            phone = browser.new_context(viewport={"width": 390, "height": 800}, user_agent=ANDROID, has_touch=True, is_mobile=True)
            small = phone.new_page()
            small.on("pageerror", lambda error: errors.append(str(error)))
            persona(small, "alice", lang="es")
            at(small, "done", 25)
            check("A phone is not shown a code to scan", small.locator(".guide-qr").count() == 0)
            fits(small, "Phone, ready")
            photo(small, "11-es-phone")
            small.goto(args.base + "/?lang=es"); small.wait_for_timeout(600); fits(small, "Phone, home")
            for width in (390, 360, 320):
                small.set_viewport_size({"width": width, "height": 800})
                small.goto(args.base + "/?lang=es"); small.wait_for_timeout(600)
                fits(small, f"Phone, home at {width}")
                menu = small.locator(".site-menu-button").bounding_box()
                check(f"The menu button is on the screen at {width}", menu["x"] + menu["width"] <= width, menu)
            small.set_viewport_size({"width": 390, "height": 800})
            photo(small, "13-es-phone-home")
            persona(small, "admin", lang="es")
            at(small, "pc"); fits(small, "Phone without a PC")
            small.set_viewport_size({"width": 320, "height": 700})
            fits(small, "Narrow phone")
            photo(small, "12-es-phone-pc")
            small.get_by_role("button", name="Estoy en mi PC").click()
            at(small, "programs"); fits(small, "Narrow phone, pictures")
            small.get_by_role("button", name="Sí, tengo los dos").click()
            at(small, "xt"); fits(small, "Narrow phone, XT picture")
            check("No JavaScript errors", not errors, errors)
            browser.close()
    except Exception as error:  # Reported below with its own exit code.
        results.append({"label": "Finished without a problem", "passed": False, "detail": f"{type(error).__name__}: {error}"})
        print("FAIL " + str(error), flush=True)
        subprocess.run([str(PYTHON), "-B", str(SERVICE / "rc_shoter_photo.py"), str(output), "failure.png"], env=env, timeout=40)
    finally:
        if pc:
            pc.running = False
    passed = all(item["passed"] for item in results)
    (output / "results.json").write_text(json.dumps({"passed": passed, "checks": results}, indent=2, ensure_ascii=False), encoding="utf-8")
    print(("ALL PASS " if passed else "NOT PASSED ") + str(output), flush=True)
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
