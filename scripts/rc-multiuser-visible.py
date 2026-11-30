# XAIHT — Created by Angela López Mendoza · @angelahack1
"""Visible browser acceptance of actual RC UI/routers with isolated identities.

Start rc-multiuser-server.ts in the verified foreground development console.
This harness opens real headed Chrome, keeps it open afterward and takes full
desktop photos through Tlamatini's Shoter. Google login and installed services
are deliberately outside this source check; no credentials are requested.
"""
from __future__ import annotations

import argparse
import ctypes
import json
import os
from pathlib import Path
import re
import subprocess
import time
import urllib.request

from playwright.sync_api import expect, sync_playwright

CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
SERVICE = Path(r"C:\Development\XAIHT\repo\Tlachihuani")
PYTHON = Path(r"C:\Development\XAIHT\Tlamatini\python\python.exe")


def visible_console():
    if os.name != "nt":
        raise RuntimeError("Run this Windows acceptance from the verified visible development console.")
    user32, kernel32 = ctypes.windll.user32, ctypes.windll.kernel32
    kernel32.GetConsoleWindow.restype = user32.GetForegroundWindow.restype = ctypes.c_void_p
    user32.GetAncestor.argtypes = [ctypes.c_void_p, ctypes.c_uint]
    user32.GetAncestor.restype = ctypes.c_void_p
    user32.IsWindowVisible.argtypes = user32.IsIconic.argtypes = [ctypes.c_void_p]
    window = kernel32.GetConsoleWindow()
    shown = [item for item in (window, user32.GetAncestor(window, 3) if window else None)
             if item and user32.IsWindowVisible(item) and not user32.IsIconic(item)]
    if user32.GetForegroundWindow() not in shown:
        raise RuntimeError("The development console must be visibly in front before checks begin.")


def wait_for(action, label, timeout=25):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        try:
            value = action()
            if value:
                return value
        except (OSError, ValueError, IndexError):
            pass
        time.sleep(0.25)
    raise RuntimeError("Timed out: " + label)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://127.0.0.1:8097")
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--preview-en", type=Path)
    parser.add_argument("--preview-es", type=Path)
    parser.add_argument("--visible-development", action="store_true")
    args = parser.parse_args()
    if not args.visible_development or not re.fullmatch(r"http://127\.0\.0\.1:\d+", args.base):
        parser.error("Use --visible-development with the isolated loopback QA server.")
    visible_console()
    output = args.output.resolve()
    if output.exists() or any(part.casefold() in {"users", "documents and settings"} for part in output.parts):
        parser.error("Use a fresh application-owned evidence directory outside user profiles.")
    with urllib.request.urlopen(args.base + "/__qa/health", timeout=5) as response:
        health = json.load(response)
    if health.get("fixture") is not True or health.get("database") != "memory":
        raise RuntimeError("Refusing to run against a server that is not the isolated RC fixture.")
    output.mkdir(parents=True)
    scratch = output / "scratch"
    scratch.mkdir()
    env = dict(os.environ)
    for name in ("TEMP", "TMP", "TMPDIR", "TLAMATINI_TEMP"):
        env[name] = str(scratch)
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    profile = output / "chrome-profile"
    (profile / "Default").mkdir(parents=True)
    (profile / "Default/Preferences").write_text(json.dumps({"credentials_enable_service": False,
        "credentials_enable_autosignin": False, "profile": {"password_manager_enabled": False}}), encoding="utf-8")
    started = int(time.time() * 1000)
    chrome = subprocess.Popen([str(CHROME), "--user-data-dir=" + str(profile), "--remote-debugging-port=0",
        "--remote-debugging-address=127.0.0.1", "--no-first-run", "--no-default-browser-check",
        "--disable-sync", "--disable-extensions", "--disable-background-networking", "--window-size=1360,1000",
        "--new-window", "about:blank"], env=env)
    port = wait_for(lambda: (profile / "DevToolsActivePort").read_text().splitlines()[0], "headed Chrome")
    (output / "browser.json").write_text(json.dumps({"pid": chrome.pid, "started_after_ms": started,
        "port": int(port), "profile": str(profile)}, indent=2), encoding="utf-8")
    results, photos, errors = [], [], []
    focus_identity = None

    def check(label, passed, detail=None):
        results.append({"label": label, "passed": bool(passed), "detail": detail})
        print(("PASS " if passed else "FAIL ") + label, flush=True)
        (output / "progress.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
        if not passed:
            raise AssertionError(label)

    def native_front(title=""):
        nonlocal focus_identity
        command = [str(PYTHON), "-B", str(SERVICE / "tests/integration/rc_browser_focus.py"),
                   "--pid", str(chrome.pid), "--started-after-ms", str(started), "--visible-development"]
        if focus_identity:
            command.extend(["--window", str(focus_identity["window"]), "--creation-time", str(focus_identity["creation_time"])])
        else:
            command.extend(["--title", title])
        result = subprocess.run(command, env=env, capture_output=True, text=True, encoding="utf-8", timeout=20)
        identity = json.loads(result.stdout)
        if result.returncode or not identity.get("foreground") or not identity.get("visible"):
            raise RuntimeError("The owned browser is not visibly in front: " + str(identity))
        focus_identity = identity

    def front(page):
        page.bring_to_front()
        native_front(page.title())

    def capture(label):
        path = output / (label + ".png")
        result = subprocess.run([str(PYTHON), "-B", str(SERVICE / "tests/integration/rc_shoter_photo.py"),
                                 str(output), path.name], env=env, timeout=30)
        if result.returncode or not path.is_file():
            raise RuntimeError("Shoter failed to capture the visible desktop: " + label)
        photos.append(str(path))

    def photo(page, label):
        front(page)
        page.wait_for_timeout(350)
        capture(label)

    def fit(page, label):
        width = page.evaluate("({view:innerWidth, document:document.documentElement.scrollWidth, body:document.body.scrollWidth})")
        check(label + " fits viewport", max(width["document"], width["body"]) <= width["view"] + 1, width)

    try:
        print("BOUNDARY: real website UI/routers; fixture Google identities and memory stores; no live OAuth, device, model or database.", flush=True)
        with sync_playwright() as playwright:
            browser = playwright.chromium.connect_over_cdp("http://127.0.0.1:" + port)
            context = browser.contexts[0]
            page = context.pages[0]
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.set_viewport_size({"width": 390, "height": 844})

            def persona(name, lang="en"):
                page.goto(args.base + "/__qa/persona/" + name + "?lang=" + lang)
                front(page)

            persona("anonymous")
            page.wait_for_url(re.compile(r"/login(?:\?|$)"))
            expect(page.locator('a[href="/api/oauth/start"]').last).to_be_visible()
            check("Anonymous visitor is sent to the actual Google sign-in page", page.get_by_test_id("rc-page").count() == 0)
            photo(page, "01-anonymous")

            persona("alice")
            expect(page.get_by_test_id("rc-access-gate")).to_be_visible()
            page.get_by_role("button", name="Request access", exact=True).click()
            expect(page.get_by_role("status").filter(has_text="Request sent")).to_be_visible()
            check("Pending Alice can request access but cannot see the workspace", page.get_by_test_id("rc-page").count() == 0)
            photo(page, "02-alice-pending")

            persona("admin")
            page.get_by_role("button", name="Manage remote access", exact=True).click()
            alice = page.locator("#rc-admin-content li").filter(has_text="alice@qa.example.test")
            expect(alice).to_be_visible()
            alice.get_by_role("button", name="Approve", exact=True).click()
            expect(alice).to_contain_text("Approved")
            check("Administrator approves Alice through the actual admin panel", True)
            photo(page, "03-admin-approved-alice")

            persona("alice")
            expect(page.get_by_test_id("rc-page")).to_be_visible()
            check("Approved Alice has no admin panel", page.get_by_test_id("rc-admin").count() == 0)
            denied = context.request.get(args.base + '/api/trpc/rcAccess.members?input=%7B%22json%22%3Anull%7D')
            check("Server refuses Alice's direct administrator query", denied.status == 403)
            page.locator("#rc-new-name").fill("Alice QA PC")
            page.get_by_role("button", name="Create key", exact=True).click()
            expect(page.get_by_test_id("rc-new-key-value")).to_be_visible()
            key = page.get_by_test_id("rc-new-key-value").inner_text()
            check("Alice receives one new computer key", key.startswith("xrc_"))
            poll = context.request.get(args.base + "/api/rc/poll?wait=0", headers={"Authorization": "Bearer " + key})
            check("Alice's new key passes the actual computer endpoint", poll.status == 200)
            photo(page, "04-alice-own-computer")

            # Change the authentication cookie without a document navigation:
            # the mounted React tree must discard Alice's keys and drafts once
            # the actual status poll observes Bob. No network route is mocked.
            page.locator("#rc-new-name").fill("Alice private draft computer")
            page.get_by_text("Connection diagnostics: test messages", exact=True).click()
            page.locator("#rc-message").fill("Alice private diagnostic draft")
            navigation_marker = page.evaluate("window.rcQaNavigationMarker = crypto.randomUUID()")
            context.request.get(args.base + "/__qa/persona/bob?lang=en")
            expect(page.get_by_test_id("rc-new-key")).to_have_count(0, timeout=20000)
            expect(page.get_by_test_id("rc-page")).to_be_visible()
            check("Account switch stays in the same mounted document", page.evaluate("window.rcQaNavigationMarker") == navigation_marker)
            expect(page.locator("#rc-new-name")).to_have_value("")
            expect(page.locator("#rc-message")).to_have_value("")
            check("Approved Alice-to-Bob switch clears the displayed key and private drafts", key not in page.locator("body").inner_text())
            check("Approved Bob cannot see Alice's computer", "Alice QA PC" not in page.get_by_test_id("rc-computers").inner_text())
            check("Bob has no administrator controls", page.get_by_test_id("rc-admin").count() == 0)
            page.locator("#rc-new-name").fill("Bob QA PC")
            page.get_by_role("button", name="Create key", exact=True).click()
            expect(page.get_by_test_id("rc-new-key-value")).to_be_visible()
            expect(page.get_by_test_id("rc-computers")).to_contain_text("Bob QA PC")
            check("Bob can create his own distinct computer", key != page.get_by_test_id("rc-new-key-value").inner_text())
            photo(page, "05-bob-isolated")

            persona("admin")
            page.get_by_role("button", name="Manage remote access", exact=True).click()
            alice = page.locator("#rc-admin-content li").filter(has_text="alice@qa.example.test")
            page.once("dialog", lambda dialog: dialog.accept())
            alice.get_by_role("button", name="Suspend", exact=True).click()
            expect(alice).to_contain_text("Suspended")
            poll = context.request.get(args.base + "/api/rc/poll?wait=0", headers={"Authorization": "Bearer " + key})
            check("Suspension immediately refuses the existing computer key", poll.status == 403)
            persona("alice")
            expect(page.get_by_role("heading", name="Access suspended", exact=True)).to_be_visible()
            check("Suspended Alice cannot open her former workspace", page.get_by_test_id("rc-page").count() == 0)
            photo(page, "06-alice-suspended")

            persona("admin")
            page.get_by_role("button", name="Manage remote access", exact=True).click()
            alice = page.locator("#rc-admin-content li").filter(has_text="alice@qa.example.test")
            alice.get_by_role("button", name="Approve", exact=True).click()
            expect(alice).to_contain_text("Approved")
            persona("alice")
            expect(page.get_by_test_id("rc-key-revoked")).to_be_visible()
            poll = context.request.get(args.base + "/api/rc/poll?wait=0", headers={"Authorization": "Bearer " + key})
            check("Reapproval does not resurrect Alice's old computer key", poll.status == 403)
            check("Reapproval explicitly explains that a fresh connection is required", True)
            check("Alice cannot see Bob's computer after signing in again", "Bob QA PC" not in page.get_by_test_id("rc-computers").inner_text())
            photo(page, "07-reapproved-old-key-refused")

            for lang in ("en", "es"):
                for width in (320, 390, 1280):
                    page.set_viewport_size({"width": width, "height": 844})
                    persona("alice", lang)
                    expect(page.get_by_test_id("rc-key-revoked")).to_be_visible()
                    page.get_by_test_id("rc-setup").locator("summary").click()
                    expect(page.locator("html")).to_have_attribute("lang", lang)
                    fit(page, f"{lang} approved workspace at {width}px")
                    photo(page, f"08-{lang}-workspace-{width}")
                persona("admin", lang)
                page.set_viewport_size({"width": 320, "height": 844})
                page.get_by_test_id("rc-admin").locator("button[aria-controls=rc-admin-content]").click()
                expect(page.locator("#rc-admin-content li").first).to_be_visible()
                fit(page, f"{lang} administration at 320px")
                dimensions = page.locator("#rc-invite-email").evaluate("""element => {
                    const range = document.createRange();
                    range.selectNodeContents(element.closest('label').firstChild);
                    return {width: element.getBoundingClientRect().width,
                            labelHeight: range.getBoundingClientRect().height};
                }""")
                check(f"{lang} administrator email input remains usable on a narrow phone",
                      dimensions["width"] >= 180 and 0 < dimensions["labelHeight"] < 60, dimensions)
                invited_email = f"invited-{lang}@qa.example.test"
                page.locator("#rc-invite-email").fill(invited_email)
                page.get_by_role("button", name="Autorizar correo" if lang == "es" else "Approve email", exact=True).click()
                invited = page.locator("#rc-admin-content li").filter(has_text=invited_email)
                expect(invited).to_be_visible()
                expect(invited).to_contain_text("Aprobado" if lang == "es" else "Approved")
                check(f"{lang} administrator can approve a Google-email invitation from a narrow phone", True)
                photo(page, f"09-{lang}-admin-320")

            for edition, preview in (("english", args.preview_en), ("spanish", args.preview_es)):
                if preview is None:
                    continue
                manifest = json.loads((preview / "manifest.json").read_text(encoding="utf-8"))
                for item in manifest["pages"]:
                    for width in (320, 390, 1280):
                        page.set_viewport_size({"width": width, "height": 844})
                        page.goto(item["url"])
                        front(page)
                        expect(page.locator(".account-name")).to_have_text(item["username"])
                        expect(page.locator("html")).to_have_attribute("lang", manifest["language"])
                        expect(page.locator("#website-steps-title")).to_have_text(manifest["expected_copy"]["website_steps"])
                        styling = page.locator(".account-name").evaluate("element => ({wrap:getComputedStyle(element).overflowWrap,bodyMargin:getComputedStyle(document.body).margin})")
                        check(f"{edition} {item['state']} actual template styles are loaded at {width}px",
                              styling["wrap"] == "anywhere" and styling["bodyMargin"] == "0px", styling)
                        check(f"{edition} {item['state']} username remains inert at {width}px", page.evaluate("typeof window.untrustedAccount === 'undefined'"))
                        check(f"{edition} {item['state']} optional direct section starts closed at {width}px", not page.locator("details").evaluate("el => el.open"))
                        fit(page, f"{edition} {item['state']} source-template at {width}px")
                        if width == 390:
                            photo(page, f"10-{edition}-{item['state']}-390")
                page.locator("summary").click()
                check(edition + " direct instructions can be expanded", page.locator("details").evaluate("el => el.open"))
            check("No uncaught JavaScript errors", not errors, errors)
            page.set_viewport_size({"width": 390, "height": 844})
            persona("alice")
            expect(page.get_by_test_id("rc-key-revoked")).to_be_visible()
            page.once("dialog", lambda dialog: dialog.accept())
            page.get_by_test_id("rc-computers").get_by_role("button", name="Remove", exact=True).click()
            expect(page.get_by_test_id("rc-key-revoked")).to_have_count(0)
            page.locator("#rc-new-name").fill("Alice reconnected QA PC")
            page.get_by_role("button", name="Create key", exact=True).click()
            expect(page.get_by_test_id("rc-new-key-value")).to_be_visible()
            new_key = page.get_by_test_id("rc-new-key-value").inner_text()
            check("Reapproved Alice receives a different key for her new connection", new_key != key)
            poll = context.request.get(args.base + "/api/rc/poll?wait=0", headers={"Authorization": "Bearer " + new_key})
            check("The fresh post-approval key works", poll.status == 200)
            poll = context.request.get(args.base + "/api/rc/poll?wait=0", headers={"Authorization": "Bearer " + key})
            check("The removed old key remains unusable", poll.status in (401, 403))
            photo(page, "11-final-review")
    except Exception as error:
        results.append({"label": "Acceptance completed without harness error", "passed": False,
                        "detail": type(error).__name__ + ": " + str(error)})
        print("FAIL " + str(error), flush=True)
        try:
            native_front()
            capture("failure-desktop")
        except Exception as capture_error:
            print("Failure photo unavailable: " + str(capture_error), flush=True)
    finally:
        passed = bool(results) and all(result["passed"] for result in results)
        (output / "results.json").write_text(json.dumps({"passed": passed, "checks": results, "photos": photos,
            "scope": "Actual built web UI and tRPC/HTTP policies; fixture Google identities and isolated memory stores; actual EN/ES source templates",
            "not_tested": ["Google OAuth", "production MySQL", "installed services", "real cellphone", "real model prompts"],
            "browser_retained": chrome.pid}, indent=2, ensure_ascii=False), encoding="utf-8")
        print(("PASS" if passed else "FAIL") + " visible multi-user RC: " + str(output / "results.json"), flush=True)
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
