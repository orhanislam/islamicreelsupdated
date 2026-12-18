#!/usr/bin/env python3
"""
Fast, low-RAM Playwright TikTok Studio uploader (1080p direct).
- Injects Netscape cookies.txt directly into BrowserContext (skips heavy homepage feed).
- Enables SwiftShader WebGL (--use-gl=angle --use-angle=swiftshader --enable-webgl) so TikTok Studio's
  WebCodecs VideoRenderer & CoverEditor render cleanly without AbortError crashes.
- Uses instant JS DOM checks (<15ms) to dismiss TikTok Studio non-CAPTCHA popups
  ("Turn on automatic content checks?" Cancel + floating "Got it" tooltip).
- Attaches custom 9:16 cover via CDP DOM.setFileInputFiles (Playwright fallback), verifies preview
  stability, saves cleanly, verifies main-form cover persistence, and refuses to publish cover-less video.
- Logs every step live to /tmp/tiktok_direct.log and captures /tmp/last_tiktok_upload.png.
- Never attempts to bypass CAPTCHAs; reports clearly if manual verification is requested.

Usage:
  python3 scripts/tiktok_direct_upload.py <video_path> <description> <cookies_path> <headless_0_or_1> [--cover <cover_path>] [--privacy SELF_ONLY|PUBLIC_TO_EVERYONE] [--first-comment <text>] [--disclose-commercial] [--brand-organic] [--brand-content] [--ad-authorization] [--only-show-as-ads] [--dry-run]
"""
import base64
import json
import os
import sys
import time
from playwright.sync_api import sync_playwright

LOG_FILE = "/tmp/tiktok_direct.log"


def log_step(t0: float, msg: str):
    line = f"[{time.time() - t0:5.1f}s] {msg}"
    print(line, flush=True)
    try:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        pass


def load_netscape_cookies(path: str):
    cookies = []
    with open(path, "r", encoding="utf-8", errors="ignore") as f:
        for line in f:
            s = line.strip()
            if not s:
                continue
            http_only = False
            if s.startswith("#HttpOnly_"):
                http_only = True
                s = s[len("#HttpOnly_"):]
            elif s.startswith("#"):
                continue
            parts = s.split("\t")
            if len(parts) < 7:
                continue
            domain, _inc, cpath, secure, exp, name, val = parts[:7]
            if not name:
                continue
            c = {
                "name": name,
                "value": val,
                "domain": domain,
                "path": cpath or "/",
                "secure": secure.upper() == "TRUE",
                "httpOnly": http_only,
            }
            try:
                exp_int = int(float(exp))
                if exp_int > 0:
                    c["expires"] = exp_int
            except Exception:
                pass
            cookies.append(c)
    return cookies


def dismiss_non_captcha_popups_fast(page, t0: float) -> bool:
    """
    Ultra-fast (<15ms) DOM dismissal of TikTok Studio non-CAPTCHA popups:
    - "Turn on automatic content checks?" -> clicks Cancel
    - Floating "Got it" / "Not now" onboarding tooltips -> clicks button (NEVER inside cover editor discard prompt!)
    - Cookie banner -> removes element
    Returns True if a CAPTCHA/verification dialog is detected (never touched).
    """
    try:
        res = page.evaluate("""() => {
            const bodyLow = (document.body.innerText || '').toLowerCase();
            if (bodyLow.includes('verify to continue') || bodyLow.includes('drag the slider')) {
                return { captcha: true, actions: [] };
            }
            const actions = [];
            const banner = document.querySelector('tiktok-cookie-banner');
            if (banner) { banner.remove(); actions.push('removed-cookie-banner'); }

            const hasCoverEditor = !!document.querySelector('.cover-editor-header, .CoverEditor__mainPanel');
            if (hasCoverEditor) {
                return { captcha: false, actions };
            }

            const targetLabels = ['cancel', 'got it', 'not now', 'close'];
            const buttons = Array.from(document.querySelectorAll('button'));
            for (const btn of buttons) {
                const txt = (btn.innerText || '').trim().toLowerCase();
                if (!targetLabels.includes(txt)) continue;
                const rect = btn.getBoundingClientRect();
                if (rect.width === 0 || rect.height === 0) continue;
                const inUploadCard = btn.closest('[class*="upload-card"], [class*="info-progress"], [class*="file-info"], [data-e2e*="upload"]');
                const inOverlay = !inUploadCard && btn.closest('[role="dialog"], .TUXModal, [data-floating-ui-portal], [class*="Popover"], [class*="popover"], [class*="tooltip"], [class*="Tooltip"]');
                if (txt === 'got it' || txt === 'not now' || inOverlay) {
                    btn.click();
                    actions.push('clicked:' + txt);
                }
            }
            return { captcha: false, actions };
        }""")
        if res.get("captcha"):
            log_step(t0, "CAPTCHA/verification detected on page — stopping without bypassing.")
            return True
        if res.get("actions"):
            log_step(t0, f"Dismissed popups: {res['actions']}")
            page.wait_for_timeout(400)
    except Exception as exc:
        log_step(t0, f"Popup dismiss note: {exc}")
    return False


def safe_screenshot(page, path="/tmp/last_tiktok_upload.png"):
    try:
        cdp = page.context.new_cdp_session(page)
        try:
            res = cdp.send("Page.captureScreenshot", {"format": "png"})
            data = res.get("data")
            if data:
                with open(path, "wb") as f:
                    f.write(base64.b64decode(data))
                return
        finally:
            try:
                cdp.detach()
            except Exception:
                pass
    except Exception:
        pass
    try:
        page.screenshot(path=path, timeout=5000, animations="disabled")
    except Exception:
        pass


def force_close_cover_editor(page, t0: float):
    """
    Guarantees that the `Edit cover` modal (and any nested `Discard this edit?` confirmation dialog)
    is 100% closed so the underlying `Post` button is never obstructed.
    """
    for attempt in range(4):
        is_open = page.evaluate("""() => {
            const hdr = document.querySelector('.cover-editor-header, .CoverEditor__mainPanel');
            if (hdr && hdr.getBoundingClientRect().width > 0) return true;
            const body = (document.body.innerText || '').toLowerCase();
            return body.includes('discard this edit?');
        }""")
        if not is_open:
            return True

        # 1. If "Discard this edit?" confirmation dialog is visible, click the red "Discard" button!
        discard_clicked = page.evaluate("""() => {
            const body = (document.body.innerText || '').toLowerCase();
            if (!body.includes('discard this edit?')) return null;
            const btns = Array.from(document.querySelectorAll('button'));
            for (const b of btns) {
                const txt = (b.innerText || '').trim().toLowerCase();
                const r = b.getBoundingClientRect();
                if (txt === 'discard' && r.width > 0 && r.height > 0) {
                    // Ensure it is inside a dialog/modal and not the main page bottom Discard button
                    const inDialog = b.closest('[role="dialog"], .TUXModal, .Dialog__content, [class*="Modal"], [class*="modal"]');
                    if (inDialog || r.y < 650) {
                        b.click();
                        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
                    }
                }
            }
            return null;
        }""")
        if discard_clicked:
            try:
                page.mouse.click(discard_clicked["x"], discard_clicked["y"])
            except Exception:
                pass
            log_step(t0, "Clicked 'Discard' on 'Discard this edit?' confirmation modal.")
            page.wait_for_timeout(900)
            continue

        # 2. Otherwise click 'Cancel' in `.cover-editor-header`
        cancel_rect = page.evaluate("""() => {
            const scope = document.querySelector('.cover-editor-header, .CoverEditor__mainPanel, [role="dialog"]');
            if (!scope) return null;
            for (const b of Array.from(scope.querySelectorAll('button.header-button, button'))) {
                const txt = (b.innerText || '').trim().toLowerCase();
                const r = b.getBoundingClientRect();
                if (txt === 'cancel' && r.width > 0 && r.height > 0) {
                    b.click();
                    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
                }
            }
            return null;
        }""")
        if cancel_rect:
            try:
                page.mouse.click(cancel_rect["x"], cancel_rect["y"])
            except Exception:
                pass
            page.wait_for_timeout(800)
        else:
            try:
                page.keyboard.press("Escape")
            except Exception:
                pass
            page.wait_for_timeout(600)

    return not page.evaluate("""() => {
        const hdr = document.querySelector('.cover-editor-header, .CoverEditor__mainPanel');
        return !!(hdr && hdr.getBoundingClientRect().width > 0);
    }""")


def _attach_cover_file(page, abs_cover: str, t0: float) -> bool:
    """Attaches cover JPEG via CDP DOM.setFileInputFiles (fallback: Playwright locator.set_input_files)."""
    try:
        cdp = page.context.new_cdp_session(page)
        try:
            # depth=1 fetches only the root nodeId; Blink's DOM.querySelector searches the full DOM cleanly
            # without serializing thousands of CoverEditor SVG/Canvas nodes over CDP.
            doc = cdp.send("DOM.getDocument", {"depth": 1})
            root_id = doc["root"]["nodeId"]
            node_id = 0
            for selector in (
                '.ImageUpload__root input[type="file"]',
                'input[type="file"][accept*="image"]',
            ):
                q = cdp.send("DOM.querySelector", {"nodeId": root_id, "selector": selector})
                if q.get("nodeId"):
                    node_id = q["nodeId"]
                    break
            if node_id:
                cdp.send("DOM.setFileInputFiles", {"nodeId": node_id, "files": [abs_cover]})
                log_step(t0, "Attached custom cover image via CDP DOM.setFileInputFiles!")
                return True
        finally:
            try:
                cdp.detach()
            except Exception:
                pass
    except Exception as cdp_err:
        log_step(t0, f"CDP cover attach note ({cdp_err}); trying Playwright locator...")

    try:
        cov_input = page.locator('.ImageUpload__root input[type="file"], input[type="file"][accept*="image"]').first
        cov_input.wait_for(state="attached", timeout=8000)
        cov_input.set_input_files(abs_cover, timeout=15000)
        log_step(t0, "Attached custom cover image via Playwright set_input_files fallback!")
        return True
    except Exception as attach_err:
        log_step(t0, f"Cover input attach failed ({attach_err}); closing cover editor cleanly.")
        return False


def _wait_for_cover_preview(page, timeout_s: float = 12.0) -> bool:
    """Polls until img.ImageUpload__preview inside CoverEditor is mounted and decoded."""
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        ready = page.evaluate("""() => {
            const img = document.querySelector('img.ImageUpload__preview');
            return !!(img && img.complete && img.naturalWidth > 0);
        }""")
        if ready:
            return True
        page.wait_for_timeout(450)
    return False


def apply_custom_cover(page, cover_path: str, t0: float) -> bool:
    """
    Uploads and saves a custom 9:16 cover JPEG in TikTok Studio Web Upload:
    1. Records `before_cover_src` of `[data-e2e="cover_container"] img`.
    2. Clicks `Edit cover` and waits for CoverEditor FramePicker/canvas initialization.
    3. Attaches `cover_path` via CDP `DOM.setFileInputFiles` (Playwright fallback) and verifies
       `img.ImageUpload__preview` stays stably rendered across a 2.0s React settle window (re-attaching once if reset).
    4. Clicks `Save`, waits for the modal to close, and verifies `[data-e2e="cover_container"] img` updated.
    """
    if not cover_path or not os.path.exists(cover_path):
        log_step(t0, f"Cover skipped: file not found ({cover_path})")
        return False

    abs_cover = os.path.abspath(cover_path)
    try:
        try:
            page.keyboard.press("Escape")
        except Exception:
            pass
        page.evaluate("""() => {
            if (document.activeElement && typeof document.activeElement.blur === 'function') {
                document.activeElement.blur();
            }
            const popovers = document.querySelectorAll('[data-floating-ui-portal], [class*="mention-list"], [class*="hashtag-list"]');
            for (const p of popovers) {
                if (!p.querySelector('.cover-editor-header')) p.remove();
            }
        }""")
        page.wait_for_timeout(350)

        before_cover_src = page.evaluate("""() => {
            const img = document.querySelector('[data-e2e="cover_container"] img');
            return img ? (img.currentSrc || img.src || '') : '';
        }""") or ""

        log_step(t0, f"Opening Edit cover modal to attach custom cover: {cover_path}")
        opened = page.evaluate("""() => {
            const container = document.querySelector('[data-e2e="cover_container"]') || document;
            const els = Array.from(container.querySelectorAll('div, button, span'));
            const exact = els.filter(el => /^edit cover$/i.test((el.innerText || '').trim()) && el.getBoundingClientRect().width > 0);
            const target = exact[exact.length - 1];
            if (!target) return false;
            target.scrollIntoView({ block: 'center' });
            target.click();
            return true;
        }""")
        if not opened:
            log_step(t0, "Edit cover button not found on page.")
            return False

        # Give CoverEditor / FramePicker 5s uninterrupted settle so WebCodecs frame capture completes without renderer IPC stalls
        page.wait_for_timeout(5000)
        modal_opened = page.evaluate("""() => {
            return !!document.querySelector('.cover-editor-header, .CoverEditor__mainPanel, .ImageUpload__root');
        }""")
        if not modal_opened:
            edit_rect = page.evaluate("""() => {
                const container = document.querySelector('[data-e2e="cover_container"]') || document;
                const els = Array.from(container.querySelectorAll('div, button, span'));
                const exact = els.filter(el => /^edit cover$/i.test((el.innerText || '').trim()) && el.getBoundingClientRect().width > 0);
                const target = exact[exact.length - 1];
                if (!target) return null;
                const r = target.getBoundingClientRect();
                return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
            }""")
            if edit_rect:
                page.mouse.click(edit_rect["x"], edit_rect["y"])
                page.wait_for_timeout(3500)

        # Ensure file input is present (switch to Upload cover tab if needed)
        has_input = page.evaluate("""() => {
            return !!document.querySelector('.ImageUpload__root input[type="file"], input[type="file"][accept*="image"]');
        }""")
        if not has_input:
            page.evaluate("""() => {
                const scope = document.querySelector('.CoverEditor__mainPanel, .cover-editor-header, [role="dialog"]') || document;
                for (const el of Array.from(scope.querySelectorAll('button, div, span'))) {
                    const txt = (el.innerText || '').trim().toLowerCase();
                    if (txt === 'upload cover' && el.getBoundingClientRect().width > 0) {
                        el.click();
                        break;
                    }
                }
            }""")
            page.wait_for_timeout(800)

        if not _attach_cover_file(page, abs_cover, t0):
            force_close_cover_editor(page, t0)
            return False

        preview_ready = _wait_for_cover_preview(page, timeout_s=12.0)
        if preview_ready:
            log_step(t0, "Custom cover preview (ImageUpload__preview) loaded cleanly! Verifying stability...")
            page.wait_for_timeout(2000)
            preview_ready = _wait_for_cover_preview(page, timeout_s=1.0)
            if not preview_ready:
                log_step(t0, "Cover preview vanished during 2s settle; re-attaching once...")
                if _attach_cover_file(page, abs_cover, t0):
                    preview_ready = _wait_for_cover_preview(page, timeout_s=10.0)
                    if preview_ready:
                        page.wait_for_timeout(1800)
                        preview_ready = _wait_for_cover_preview(page, timeout_s=1.0)

        if not preview_ready:
            log_step(t0, "Custom cover preview did not stay stable in CoverEditor; force-closing modal cleanly.")
            force_close_cover_editor(page, t0)
            return False

        log_step(t0, "Custom cover preview verified stable inside CoverEditor!")

        # Wait briefly for Save button to be enabled, then click Save
        save_coords = None
        save_wait_deadline = time.time() + 4.0
        while time.time() < save_wait_deadline:
            save_coords = page.evaluate("""() => {
                const btns = Array.from(document.querySelectorAll('button.header-button, .cover-editor-header button, [role="dialog"] button'));
                for (const b of btns) {
                    const txt = (b.innerText || '').trim().toLowerCase();
                    const r = b.getBoundingClientRect();
                    const disabled = b.disabled || b.getAttribute('aria-disabled') === 'true';
                    if ((txt === 'save' || txt === 'confirm') && r.width > 0 && !disabled) {
                        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
                    }
                }
                return null;
            }""")
            if save_coords:
                break
            page.wait_for_timeout(300)

        def _click_save_btn():
            save_btn = page.locator('button.header-button:has-text("Save"), .cover-editor-header button:has-text("Save")').first
            try:
                save_btn.click(timeout=5000)
                return True
            except Exception:
                coords = page.evaluate("""() => {
                    const btns = Array.from(document.querySelectorAll('button.header-button, .cover-editor-header button, [role="dialog"] button'));
                    for (const b of btns) {
                        const txt = (b.innerText || '').trim().toLowerCase();
                        const r = b.getBoundingClientRect();
                        if ((txt === 'save' || txt === 'confirm') && r.width > 0 && !b.disabled) {
                            b.click();
                            return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
                        }
                    }
                    return null;
                }""") or save_coords
                if coords:
                    page.mouse.click(coords["x"], coords["y"])
                    return True
            return False

        _click_save_btn()
        log_step(t0, "Clicked cover editor Save button — waiting for modal to close...")

        close_deadline = time.time() + 12.0
        retried_save_click = False
        modal_closed = False
        while time.time() < close_deadline:
            still_open = page.evaluate("""() => {
                const hdr = document.querySelector('.cover-editor-header, .CoverEditor__mainPanel');
                return !!(hdr && hdr.getBoundingClientRect().width > 0);
            }""")
            if not still_open:
                modal_closed = True
                break
            if not retried_save_click and (close_deadline - time.time()) < 7.5:
                retried_save_click = True
                log_step(t0, "Cover modal still open after Save wait — retrying Save click once...")
                _click_save_btn()
            page.wait_for_timeout(400)

        if not modal_closed:
            log_step(t0, "Cover modal stayed open past Save wait; force-closing cleanly.")
            force_close_cover_editor(page, t0)
            return False

        # Verify custom cover persisted on main upload form thumbnail!
        page.wait_for_timeout(1200)
        verify_deadline = time.time() + 5.0
        form_verified = False
        last_form_info = {}
        while time.time() < verify_deadline:
            last_form_info = page.evaluate("""(beforeSrc) => {
                const img = document.querySelector('[data-e2e="cover_container"] img');
                const src = img ? (img.currentSrc || img.src || '') : '';
                const loaded = !!(img && img.complete && img.naturalWidth > 0);
                const changed = !!src && src !== beforeSrc;
                return { hasImg: !!img, loaded, changed, src: src.slice(0, 120), width: img ? img.naturalWidth : 0 };
            }""", before_cover_src)
            if last_form_info.get("loaded") and last_form_info.get("changed"):
                form_verified = True
                break
            page.wait_for_timeout(450)

        log_step(t0, f"Post-Save form cover check: {last_form_info} (before={before_cover_src[:80]})")
        if not form_verified:
            log_step(t0, "Custom cover did NOT persist on main upload form after Save!")
            return False

        log_step(t0, "Custom cover saved & persisted on main upload form!")
        return True
    except Exception as exc:
        log_step(t0, f"Custom cover error: {exc}")
        try:
            force_close_cover_editor(page, t0)
        except Exception:
            pass
        return False


def apply_visibility_setting(page, privacy_level: str, t0: float) -> bool:
    """
    Explicitly selects TikTok Studio's 'Who can see this post' / 'Who can watch this video' dropdown option:
    - SELF_ONLY -> 'Only you' (fail-closed if unable to leave 'Everyone'!)
    - PUBLIC_TO_EVERYONE -> 'Everyone' (actively leaves sticky 'Only you' from prior draft runs!)
    """
    want_self_only = privacy_level == "SELF_ONLY"
    private_tokens = ["only you", "only me", "private", "само вие", "само аз", "само за мен"]
    public_tokens = ["everyone", "public", "всички"]
    target_tokens = private_tokens if want_self_only else public_tokens

    find_trigger_js = """
        const findVisibilityTrigger = () => {
            const container =
                document.querySelector('[data-e2e="video_visibility_container"]') ||
                document.querySelector('.view-auth-container') ||
                document.querySelector('[data-e2e*="view_auth"], [data-e2e*="visibility"], [data-e2e*="privacy"]') ||
                Array.from(document.querySelectorAll('div, section')).find(el => {
                    const t = (el.innerText || '').trim().toLowerCase();
                    return (
                        (t.startsWith('who can see this post') ||
                         t.startsWith('who can watch this video') ||
                         t.startsWith('кой може да')) &&
                        t.length < 240 &&
                        el.querySelector('[role="combobox"], button.Select__trigger, button')
                    );
                });
            return container
                ? container.querySelector('button[role="combobox"], button.Select__trigger, [role="combobox"], button, [class*="Select__trigger"]')
                : null;
        };
    """

    try:
        last_stuck_private = False
        for attempt in range(1, 3):
            cur_state = page.evaluate(f"""(targets) => {{
                {find_trigger_js}
                const matchesTarget = (txt) => {{
                    const low = (txt || '').trim().toLowerCase();
                    return targets.some(tok => low === tok || low.includes(tok));
                }};
                const trigger = findVisibilityTrigger();
                if (!trigger) return {{ found: false, alreadySet: false, text: '' }};
                const curText = (trigger.innerText || trigger.textContent || '').trim();
                if (matchesTarget(curText)) {{
                    return {{ found: true, alreadySet: true, text: curText }};
                }}
                trigger.scrollIntoView({{ block: 'center' }});
                const r = trigger.getBoundingClientRect();
                trigger.click();
                return {{
                    found: true,
                    alreadySet: false,
                    text: curText,
                    rect: r.width > 0 ? {{ x: r.x + r.width / 2, y: r.y + r.height / 2 }} : null,
                }};
            }}""", target_tokens)

            if cur_state.get("alreadySet"):
                log_step(t0, f"Visibility already matches {privacy_level} ('{cur_state.get('text')}').")
                return True

            if not cur_state.get("found"):
                log_step(t0, f"Visibility dropdown not located for {privacy_level}.")
                return not want_self_only

            page.wait_for_timeout(450)
            has_listbox = page.evaluate("""() => !!document.querySelector('[role="listbox"] [role="option"], [role="option"].Select__item, [role="option"]')""")
            if not has_listbox and cur_state.get("rect"):
                page.mouse.click(cur_state["rect"]["x"], cur_state["rect"]["y"])
                page.wait_for_timeout(450)

            selected = page.evaluate("""(targets) => {
                const opts = Array.from(document.querySelectorAll('[role="listbox"] [role="option"], [role="option"].Select__item, [role="option"], [data-floating-ui-portal] [class*="select-option"]'));
                for (const opt of opts) {
                    const txt = (opt.innerText || opt.textContent || '').trim();
                    const low = txt.toLowerCase();
                    if (!low || low.length > 70) continue;
                    const r = opt.getBoundingClientRect();
                    if (r.width === 0 || r.height === 0) continue;
                    if (targets.some(tok => low === tok || low.startsWith(tok) || low.includes(tok))) {
                        opt.scrollIntoView({ block: 'center' });
                        const r2 = opt.getBoundingClientRect();
                        opt.click();
                        return {
                            clicked: true,
                            chosen: txt,
                            rect: r2.width > 0 ? { x: r2.x + r2.width / 2, y: r2.y + r2.height / 2 } : null,
                        };
                    }
                }
                return { clicked: false };
            }""", target_tokens)

            if selected.get("clicked") and selected.get("rect"):
                page.wait_for_timeout(180)
                still_old = page.evaluate(f"""(targets) => {{
                    {find_trigger_js}
                    const trigger = findVisibilityTrigger();
                    const curText = (trigger?.innerText || trigger?.textContent || '').trim().toLowerCase();
                    return !targets.some(tok => curText === tok || curText.includes(tok));
                }}""", target_tokens)
                if still_old:
                    page.mouse.click(selected["rect"]["x"], selected["rect"]["y"])

            page.wait_for_timeout(450)
            verified_state = page.evaluate(f"""(args) => {{
                {find_trigger_js}
                const trigger = findVisibilityTrigger();
                const curText = (trigger?.innerText || trigger?.textContent || '').trim();
                const low = curText.toLowerCase();
                return {{
                    text: curText,
                    verified: args.targets.some(tok => low === tok || low.includes(tok)),
                    stuckPrivate: args.privates.some(tok => low === tok || low.includes(tok)),
                }};
            }}""", {"targets": target_tokens, "privates": private_tokens})

            log_step(
                t0,
                f"Visibility post-verify (attempt {attempt}) for {privacy_level}: verified={verified_state.get('verified')} triggerText='{verified_state.get('text')}'",
            )
            if verified_state.get("verified"):
                return True
            if not want_self_only and not verified_state.get("stuckPrivate"):
                return True
            last_stuck_private = bool(verified_state.get("stuckPrivate"))
            page.wait_for_timeout(350)

        if want_self_only:
            return False
        return not last_stuck_private
    except Exception as exc:
        log_step(t0, f"Visibility selection note ({privacy_level}): {exc}")
        return not want_self_only


def apply_content_disclosure_setting(
    page,
    disclose_commercial: bool,
    brand_organic: bool,
    brand_content: bool,
    ad_authorization: bool,
    only_show_as_ads: bool,
    t0: float,
) -> dict:
    """
    Configures TikTok Studio's 'Disclose post content' / 'Disclosure and ads setting' controls:
    - Expands 'Show more' (`[data-e2e="advanced_settings_container"]`) so disclosure controls mount.
    - When `disclose_commercial=True` (e.g. Nur Pazar commercial ads):
        * Turns ON 'Disclose post content' (`[data-e2e="disclose_content_container"]`).
        * Checks/unchecks 'Your brand' (`brand_organic`) and 'Branded content' (`brand_content`).
        * Ensures 'Ad authorization' (`ad_authorization`) and 'Only show as ads' (`only_show_as_ads`)
          match requested booleans if rendered in the current Web Studio UI (default OFF).
        * Re-reads and strictly verifies every state from the live DOM (fail-closed if unverified).
    - When `disclose_commercial=False` (e.g. Da'wah videos):
        * Verifies 'Disclose post content' is OFF (actively disables it if TikTok kept it sticky ON).
    """
    if disclose_commercial and not (brand_organic or brand_content):
        return {
            "ok": False,
            "error": "Commercial disclosure requires brand_organic=True or brand_content=True.",
            "discloseCommercialContent": False,
            "yourBrand": False,
            "brandedContent": False,
            "adAuthorization": False,
            "onlyShowAsAds": False,
        }

    def _expand_show_more() -> bool:
        res = page.evaluate("""() => {
            const box = document.querySelector('[data-e2e="disclose_content_container"]');
            const adv = document.querySelector('[data-e2e="advanced_settings_container"]');
            const advTxt = (adv?.innerText || '').trim().toLowerCase();
            const isCollapsed = !!(
                adv &&
                (adv.classList.contains('collapsed') ||
                 advTxt.includes('show more') ||
                 advTxt.includes('see more') ||
                 advTxt.includes('покажи повече'))
            );
            const boxRect = box ? box.getBoundingClientRect() : null;
            const boxVisible = !!(boxRect && boxRect.width > 0 && boxRect.height > 0);
            if (boxVisible && !isCollapsed) {
                return { alreadyOpen: true, clicked: false };
            }
            if (adv && isCollapsed) {
                adv.scrollIntoView({ block: 'center' });
                const r = adv.getBoundingClientRect();
                adv.click();
                return { alreadyOpen: false, clicked: true, rect: r.width > 0 ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null };
            }
            const candidates = Array.from(document.querySelectorAll('button, div, span'));
            for (const el of candidates) {
                const txt = (el.innerText || '').trim().toLowerCase();
                if ((txt === 'show more' || txt === 'see more' || txt === 'покажи повече') && el.getBoundingClientRect().width > 0) {
                    el.scrollIntoView({ block: 'center' });
                    const r = el.getBoundingClientRect();
                    el.click();
                    return { alreadyOpen: false, clicked: true, rect: { x: r.x + r.width / 2, y: r.y + r.height / 2 } };
                }
            }
            return { alreadyOpen: boxVisible, clicked: false };
        }""")
        if res.get("alreadyOpen"):
            return True
        if res.get("clicked"):
            page.wait_for_timeout(700)
            expanded_ok = page.evaluate("""() => {
                const box = document.querySelector('[data-e2e="disclose_content_container"]');
                const adv = document.querySelector('[data-e2e="advanced_settings_container"]');
                const advTxt = (adv?.innerText || '').trim().toLowerCase();
                const stillCollapsed = !!(adv && (adv.classList.contains('collapsed') || advTxt.includes('show more') || advTxt.includes('see more')));
                const r = box ? box.getBoundingClientRect() : null;
                return !!(r && r.width > 0 && r.height > 0 && !stillCollapsed);
            }""")
            if not expanded_ok and res.get("rect"):
                try:
                    page.mouse.click(res["rect"]["x"], res["rect"]["y"])
                    page.wait_for_timeout(700)
                except Exception:
                    pass
            return bool(page.evaluate("""() => {
                const box = document.querySelector('[data-e2e="disclose_content_container"]');
                const r = box ? box.getBoundingClientRect() : null;
                return !!(r && r.width > 0 && r.height > 0);
            }"""))
        return False

    read_state_js = """() => {
        const findDiscloseContainer = () => {
            const direct = document.querySelector('[data-e2e="disclose_content_container"]');
            if (direct) return direct;
            const els = Array.from(document.querySelectorAll('div, section, label'));
            for (const el of els) {
                const t = (el.innerText || '').trim().toLowerCase();
                if (
                    (t.startsWith('disclose post content') ||
                     t.startsWith('disclose commercial content') ||
                     t.startsWith('disclose video content')) &&
                    t.length < 220 &&
                    el.querySelector('input[role="switch"], input[type="checkbox"], [role="switch"]')
                ) {
                    return el;
                }
            }
            return null;
        };

        const isSwitchChecked = (sw) => {
            if (!sw) return false;
            const wrapper = sw.closest('.Switch__content, [role="switch"]');
            if (sw.tagName === 'INPUT') {
                if (sw.checked) return true;
                if (wrapper && (wrapper.getAttribute('aria-checked') === 'true' || wrapper.getAttribute('data-state') === 'checked')) {
                    return true;
                }
                return false;
            }
            return sw.getAttribute('aria-checked') === 'true' || sw.getAttribute('data-state') === 'checked';
        };

        const findOptionCheckbox = (scope, tokens) => {
            if (!scope) return null;
            const nodes = Array.from(scope.querySelectorAll('div, label'));
            const matches = nodes.filter(el => {
                const t = (el.innerText || '').trim().toLowerCase();
                if (!t || t.length > 240) return false;
                if (!tokens.some(tok => t === tok || t.startsWith(tok))) return false;
                const cbs = el.querySelectorAll('input[type="checkbox"]');
                return cbs.length === 1;
            });
            const best = matches[matches.length - 1];
            if (!best) return null;
            const cb = best.querySelector('input[type="checkbox"]');
            if (!cb) return null;
            const lbl = cb.closest('label');
            const checked = !!cb.checked || cb.getAttribute('aria-checked') === 'true' || lbl?.getAttribute('data-checked') === 'true';
            const disabled = !!cb.disabled || cb.getAttribute('aria-disabled') === 'true' || lbl?.getAttribute('data-disabled') === 'true';
            return { container: best, input: cb, label: lbl, checked, disabled };
        };

        const findNamedSwitch = (scope, tokens) => {
            if (!scope) return null;
            const nodes = Array.from(scope.querySelectorAll('div, section, label'));
            const matches = nodes.filter(el => {
                const t = (el.innerText || '').trim().toLowerCase();
                if (!t || t.length > 260) return false;
                if (!tokens.some(tok => t.startsWith(tok))) return false;
                const sws = el.querySelectorAll('input[role="switch"], input[type="checkbox"], [role="switch"]');
                return sws.length === 1;
            });
            const best = matches[matches.length - 1];
            if (!best) return null;
            const sw = best.querySelector('input[role="switch"], input[type="checkbox"], [role="switch"]');
            if (!sw) return null;
            return { container: best, sw, checked: isSwitchChecked(sw) };
        };

        const box = findDiscloseContainer();
        const scope = box ? (box.parentElement || document) : document;
        const sw = box ? box.querySelector('input[role="switch"], input[type="checkbox"], [role="switch"]') : null;
        const discloseOn = isSwitchChecked(sw);
        const yb = findOptionCheckbox(scope, ['your brand', 'вашата марка']);
        const bc = findOptionCheckbox(scope, ['branded content', 'брандирано съдържание']);
        const adAuth = findNamedSwitch(document, ['ad authorization', 'разрешение за реклама']);
        const onlyAds = findNamedSwitch(document, ['only show as ads', 'показвай само като реклама']);

        return {
            found: !!sw,
            discloseOn,
            yourBrandFound: !!yb,
            yourBrandChecked: yb ? yb.checked : false,
            brandedContentFound: !!bc,
            brandedContentChecked: bc ? bc.checked : false,
            adAuthPresent: !!adAuth,
            adAuthOn: adAuth ? adAuth.checked : false,
            onlyAdsPresent: !!onlyAds,
            onlyAdsOn: onlyAds ? onlyAds.checked : false,
        };
    }"""

    def _toggle_switch_to(tokens, desired: bool, use_disclose_container: bool = False, state_key: str = "discloseOn"):
        info = page.evaluate("""(args) => {
            let sw = null;
            let clickTarget = null;
            if (args.useDiscloseContainer) {
                const box = document.querySelector('[data-e2e="disclose_content_container"]');
                if (box) {
                    sw = box.querySelector('input[role="switch"], input[type="checkbox"], [role="switch"]');
                    clickTarget = box.querySelector('.Switch__content') || sw;
                }
            }
            if (!sw) {
                const nodes = Array.from(document.querySelectorAll('div, section, label'));
                const matches = nodes.filter(el => {
                    const t = (el.innerText || '').trim().toLowerCase();
                    if (!t || t.length > 260) return false;
                    if (!args.tokens.some(tok => t.startsWith(tok))) return false;
                    return el.querySelectorAll('input[role="switch"], input[type="checkbox"], [role="switch"]').length === 1;
                });
                const best = matches[matches.length - 1];
                if (best) {
                    sw = best.querySelector('input[role="switch"], input[type="checkbox"], [role="switch"]');
                    clickTarget = best.querySelector('.Switch__content') || sw;
                }
            }
            if (!sw) return { found: false };
            const wrapper = sw.closest('.Switch__content, [role="switch"]');
            const cur = sw.tagName === 'INPUT'
                ? (!!sw.checked || wrapper?.getAttribute('aria-checked') === 'true' || wrapper?.getAttribute('data-state') === 'checked')
                : (sw.getAttribute('aria-checked') === 'true' || sw.getAttribute('data-state') === 'checked');
            if (cur === args.desired) return { found: true, changed: false, cur };
            (clickTarget || sw).scrollIntoView({ block: 'center' });
            const r = (clickTarget || sw).getBoundingClientRect();
            sw.click();
            return {
                found: true,
                changed: true,
                rect: r.width > 0 ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null,
            };
        }""", {"tokens": tokens, "desired": desired, "useDiscloseContainer": use_disclose_container})
        if info.get("changed"):
            page.wait_for_timeout(300)
            after = page.evaluate(read_state_js)
            actual = after.get(state_key)
            if actual is not None and actual != desired and info.get("rect"):
                try:
                    page.mouse.click(info["rect"]["x"], info["rect"]["y"])
                except Exception:
                    pass
            page.wait_for_timeout(700)

    def _set_disclosure_checkbox(tokens, desired: bool):
        info = page.evaluate("""(args) => {
            const box = document.querySelector('[data-e2e="disclose_content_container"]');
            const scope = box ? (box.parentElement || document) : document;
            const nodes = Array.from(scope.querySelectorAll('div, label'));
            const matches = nodes.filter(el => {
                const t = (el.innerText || '').trim().toLowerCase();
                if (!t || t.length > 240) return false;
                if (!args.tokens.some(tok => t === tok || t.startsWith(tok))) return false;
                return el.querySelectorAll('input[type="checkbox"]').length === 1;
            });
            const best = matches[matches.length - 1];
            if (!best) return { found: false };
            const cb = best.querySelector('input[type="checkbox"]');
            const lbl = cb.closest('label') || best;
            const cur = !!cb.checked || cb.getAttribute('aria-checked') === 'true' || lbl?.getAttribute('data-checked') === 'true';
            if (cur === args.desired) return { found: true, changed: false, cur };
            lbl.scrollIntoView({ block: 'center' });
            const r = lbl.getBoundingClientRect();
            cb.click();
            return {
                found: true,
                changed: true,
                rect: r.width > 0 ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null,
            };
        }""", {"tokens": tokens, "desired": desired})
        if info.get("changed"):
            page.wait_for_timeout(250)
            # Mouse fallback if React checkbox state did not respond to synthetic input.click()
            check_now = page.evaluate("""(args) => {
                const box = document.querySelector('[data-e2e="disclose_content_container"]');
                const scope = box ? (box.parentElement || document) : document;
                const nodes = Array.from(scope.querySelectorAll('div, label'));
                const matches = nodes.filter(el => {
                    const t = (el.innerText || '').trim().toLowerCase();
                    return t && t.length <= 240 && args.tokens.some(tok => t === tok || t.startsWith(tok)) && el.querySelectorAll('input[type="checkbox"]').length === 1;
                });
                const best = matches[matches.length - 1];
                const cb = best?.querySelector('input[type="checkbox"]');
                const lbl = cb?.closest('label');
                return !!(cb?.checked || cb?.getAttribute('aria-checked') === 'true' || lbl?.getAttribute('data-checked') === 'true');
            }""", {"tokens": tokens})
            if check_now != desired and info.get("rect"):
                try:
                    page.mouse.click(info["rect"]["x"], info["rect"]["y"])
                except Exception:
                    pass
            page.wait_for_timeout(450)

    try:
        _expand_show_more()
        last_state = {}
        for attempt in range(1, 3):
            cur = page.evaluate(read_state_js)
            if not cur.get("found"):
                _expand_show_more()
                page.wait_for_timeout(500)
                cur = page.evaluate(read_state_js)

            if not cur.get("found"):
                if not disclose_commercial:
                    log_step(t0, "Content disclosure section not shown; non-commercial post keeps default OFF.")
                    return {
                        "ok": True,
                        "found": False,
                        "discloseCommercialContent": False,
                        "yourBrand": False,
                        "brandedContent": False,
                        "adAuthorization": False,
                        "onlyShowAsAds": False,
                    }
                last_state = cur
                page.wait_for_timeout(500)
                continue

            # 1. Master switch: Disclose post content / Disclose commercial content
            if cur.get("discloseOn") != disclose_commercial:
                _toggle_switch_to(
                    ["disclose post content", "disclose commercial content", "disclose video content"],
                    disclose_commercial,
                    use_disclose_container=True,
                    state_key="discloseOn",
                )

            # 2. Sub-options when Disclose commercial content is ON
            if disclose_commercial:
                _set_disclosure_checkbox(["your brand", "вашата марка"], brand_organic)
                _set_disclosure_checkbox(["branded content", "брандирано съдържание"], brand_content)

            # 3. Optional Ad settings toggles (if rendered in Web Studio UI variant)
            cur_mid = page.evaluate(read_state_js)
            if cur_mid.get("adAuthPresent") and cur_mid.get("adAuthOn") != ad_authorization:
                _toggle_switch_to(
                    ["ad authorization", "разрешение за реклама"],
                    ad_authorization,
                    use_disclose_container=False,
                    state_key="adAuthOn",
                )
            if cur_mid.get("onlyAdsPresent") and cur_mid.get("onlyAdsOn") != only_show_as_ads:
                _toggle_switch_to(
                    ["only show as ads", "показвай само като реклама"],
                    only_show_as_ads,
                    use_disclose_container=False,
                    state_key="onlyAdsOn",
                )

            page.wait_for_timeout(400)
            final = page.evaluate(read_state_js)
            last_state = final

            if disclose_commercial:
                yb_ok = final.get("yourBrandFound") and (final.get("yourBrandChecked") == brand_organic)
                bc_ok = (
                    (final.get("brandedContentFound") and final.get("brandedContentChecked") is True)
                    if brand_content
                    else (not final.get("brandedContentChecked"))
                )
                ad_auth_ok = (not final.get("adAuthPresent")) or (final.get("adAuthOn") == ad_authorization)
                only_ads_ok = (not final.get("onlyAdsPresent")) or (final.get("onlyAdsOn") == only_show_as_ads)
                verified = bool(final.get("discloseOn")) and yb_ok and bc_ok and ad_auth_ok and only_ads_ok
            else:
                verified = not bool(final.get("discloseOn"))

            log_step(
                t0,
                f"Content disclosure post-verify (attempt {attempt}): verified={verified} "
                f"disclose={final.get('discloseOn')} yourBrand={final.get('yourBrandChecked')} "
                f"brandedContent={final.get('brandedContentChecked')} adAuth={final.get('adAuthOn')} onlyAds={final.get('onlyAdsOn')}",
            )
            if verified:
                return {
                    "ok": True,
                    "found": True,
                    "discloseCommercialContent": bool(final.get("discloseOn")),
                    "yourBrand": bool(final.get("yourBrandChecked")),
                    "brandedContent": bool(final.get("brandedContentChecked")),
                    "adAuthorization": bool(final.get("adAuthOn")),
                    "onlyShowAsAds": bool(final.get("onlyAdsOn")),
                }
            page.wait_for_timeout(500)

        return {
            "ok": False,
            "found": bool(last_state.get("found")),
            "discloseCommercialContent": bool(last_state.get("discloseOn")),
            "yourBrand": bool(last_state.get("yourBrandChecked")),
            "brandedContent": bool(last_state.get("brandedContentChecked")),
            "adAuthorization": bool(last_state.get("adAuthOn")),
            "onlyShowAsAds": bool(last_state.get("onlyAdsOn")),
        }
    except Exception as exc:
        log_step(t0, f"Content disclosure error: {exc}")
        return {
            "ok": False,
            "error": str(exc),
            "discloseCommercialContent": False,
            "yourBrand": False,
            "brandedContent": False,
            "adAuthorization": False,
            "onlyShowAsAds": False,
        }


def post_first_comment_best_effort(page, first_comment: str, description: str, t0: float) -> bool:
    """
    Safely posts the creator's first Salafi reflection comment on the just-uploaded video
    via TikTok Studio's content list (best-effort, capped to ~26s, never triggers duplicate uploads).
    """
    comment_txt = (first_comment or "").strip()
    if not comment_txt:
        return False
    try:
        log_step(t0, f"Attempting auto first comment ({len(comment_txt)} chars)...")
        if "/tiktokstudio/content" not in page.url:
            page.goto("https://www.tiktok.com/tiktokstudio/content", wait_until="domcontentloaded", timeout=15000)

        first_line = (description or "").split("\n")[0].replace("✨", "").strip()[:26].lower()
        target_href = ""
        search_deadline = time.time() + 16.0
        while time.time() < search_deadline:
            found = page.evaluate("""(matchPrefix) => {
                const links = Array.from(document.querySelectorAll('a[href*="/video/"]'));
                if (!links.length) return null;
                if (matchPrefix && matchPrefix.length >= 6) {
                    const needle = matchPrefix.slice(0, 14);
                    for (const a of links.slice(0, 5)) {
                        const row = a.closest('tr, [class*="row"], [class*="Row"], [class*="item"], [class*="Item"], div');
                        const rowTxt = (row?.innerText || a.innerText || '').toLowerCase();
                        if (rowTxt.includes(needle)) {
                            return a.href;
                        }
                    }
                }
                // Never blindly fall back to links[0] (which may be an older unrelated Da'wah or Ad video)
                return null;
            }""", first_line)
            if found and "/video/" in str(found):
                target_href = str(found)
                break
            page.wait_for_timeout(1200)

        if not target_href:
            log_step(t0, "First-comment note: uploaded video URL not yet indexed in Studio Content list.")
            return False

        page.goto(target_href, wait_until="domcontentloaded", timeout=15000)
        page.wait_for_timeout(1500)
        comment_input = page.locator('[data-e2e="comment-input"] div[contenteditable="true"], [data-e2e*="comment"] div[contenteditable="true"]').first
        comment_input.wait_for(state="visible", timeout=8000)
        comment_input.click()
        page.keyboard.insert_text(comment_txt)
        page.wait_for_timeout(300)
        post_c_btn = page.locator('[data-e2e="comment-post"]').first
        post_c_btn.click(timeout=5000)
        page.wait_for_timeout(2000)
        log_step(t0, f"First comment posted successfully on {target_href}!")
        return True
    except Exception as exc:
        log_step(t0, f"Non-fatal auto first comment skip: {exc}")
        return False


def main():
    try:
        with open(LOG_FILE, "w", encoding="utf-8") as f:
            f.write(f"=== TikTok Direct Upload started at {time.strftime('%Y-%m-%d %H:%M:%S')} ===\n")
    except Exception:
        pass

    if len(sys.argv) < 5:
        print("__UPLOAD_RESULT__:" + json.dumps({"ok": False, "error": "Missing CLI args"}))
        sys.exit(1)

    video_path = sys.argv[1]
    description = sys.argv[2]
    cookies_path = sys.argv[3]
    headless = sys.argv[4] == "1"
    extra_args = sys.argv[5:]
    dry_run = "--dry-run" in extra_args
    cover_path = ""
    if "--cover" in extra_args:
        c_idx = extra_args.index("--cover")
        if c_idx + 1 < len(extra_args):
            cover_path = extra_args[c_idx + 1]

    privacy_level = "SELF_ONLY"
    if "--privacy" in extra_args:
        p_idx = extra_args.index("--privacy")
        if p_idx + 1 < len(extra_args):
            raw_priv = (extra_args[p_idx + 1] or "").strip().upper()
            privacy_level = "PUBLIC_TO_EVERYONE" if raw_priv in ("PUBLIC_TO_EVERYONE", "PUBLIC", "DIRECT_POST", "EVERYONE") else "SELF_ONLY"

    first_comment = ""
    if "--first-comment" in extra_args:
        fc_idx = extra_args.index("--first-comment")
        if fc_idx + 1 < len(extra_args):
            first_comment = extra_args[fc_idx + 1]

    disclose_commercial = "--disclose-commercial" in extra_args
    brand_organic = "--brand-organic" in extra_args
    brand_content = "--brand-content" in extra_args
    ad_authorization = "--ad-authorization" in extra_args
    only_show_as_ads = "--only-show-as-ads" in extra_args
    if disclose_commercial and not (brand_organic or brand_content):
        print("__UPLOAD_RESULT__:" + json.dumps({
            "ok": False,
            "error": "Невалидни флагове за рекламно съдържание: при --disclose-commercial трябва --brand-organic или --brand-content.",
        }))
        sys.exit(0)

    cookies = load_netscape_cookies(cookies_path)
    if not cookies:
        print("__UPLOAD_RESULT__:" + json.dumps({"ok": False, "error": "cookies.txt е празен или невалиден."}))
        sys.exit(0)

    t0 = time.time()
    launch_args = [
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--disable-blink-features=AutomationControlled",
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-webgl",
        "--mute-audio",
        "--disk-cache-size=1",
        "--media-cache-size=1",
        "--js-flags=--max-old-space-size=512",
    ]
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(
                channel="chrome",
                headless=headless,
                args=launch_args,
            )
        except Exception as chrome_exc:
            log_step(t0, f"Chrome channel unavailable ({chrome_exc}); falling back to Playwright Chromium.")
            browser = p.chromium.launch(
                headless=headless,
                args=launch_args,
            )
        try:
            ctx = browser.new_context(viewport={"width": 1280, "height": 900}, locale="en-US")
            ctx.add_init_script("Object.defineProperty(navigator, 'webdriver', { get: () => undefined });")
            ctx.add_cookies(cookies)
            page = ctx.new_page()

            log_step(t0, "Navigating to TikTok Studio Upload...")
            file_input = page.locator('input[type="file"]').first
            loaded_form = False
            for nav_attempt in range(2):
                try:
                    page.goto("https://www.tiktok.com/tiktokstudio/upload?from=webapp", wait_until="domcontentloaded", timeout=45000)
                    file_input.wait_for(state="attached", timeout=40000)
                    loaded_form = True
                    break
                except Exception:
                    if nav_attempt == 0 and "login" not in page.url.lower():
                        log_step(t0, "Upload form slow on first navigation; reloading once...")
                        page.wait_for_timeout(1500)
                        continue

            if not loaded_form:
                cur_url = page.url
                safe_screenshot(page)
                if "login" in cur_url.lower():
                    print("__UPLOAD_RESULT__:" + json.dumps({
                        "ok": False,
                        "needsCookies": True,
                        "error": "TikTok сесията (cookies.txt) е изтекла. Моля експортирайте нови cookies от tiktok.com.",
                    }))
                    return
                print("__UPLOAD_RESULT__:" + json.dumps({
                    "ok": False,
                    "error": f"TikTok Studio формата за качване не зареди навреме (URL: {cur_url}).",
                }))
                return

            log_step(t0, f"Attaching video file: {video_path} ({os.path.getsize(video_path) // (1024 * 1024)} MB)")
            attached_video_cdp = False
            try:
                cdp_vid = page.context.new_cdp_session(page)
                doc_vid = cdp_vid.send("DOM.getDocument", {"depth": 1})
                root_vid = doc_vid["root"]["nodeId"]
                q_vid = cdp_vid.send("DOM.querySelector", {"nodeId": root_vid, "selector": 'input[type="file"][accept*="video"]'})
                if not q_vid.get("nodeId"):
                    q_vid = cdp_vid.send("DOM.querySelector", {"nodeId": root_vid, "selector": 'input[type="file"]'})
                if q_vid.get("nodeId"):
                    cdp_vid.send("DOM.setFileInputFiles", {"nodeId": q_vid["nodeId"], "files": [os.path.abspath(video_path)]})
                    attached_video_cdp = True
                    log_step(t0, "Attached MP4 instantly via native CDP DOM.setFileInputFiles!")
                cdp_vid.detach()
            except Exception as cdp_v_exc:
                log_step(t0, f"CDP video attach fallback note: {cdp_v_exc}")

            if not attached_video_cdp:
                file_input.set_input_files(video_path, timeout=90000)
                log_step(t0, "Attached MP4 via Playwright locator fallback.")

            caption_box = page.locator('div[contenteditable="true"]').first
            try:
                caption_box.wait_for(state="visible", timeout=60000)
            except Exception:
                safe_screenshot(page)
                print("__UPLOAD_RESULT__:" + json.dumps({
                    "ok": False,
                    "error": "TikTok Studio редакторът не се отвори след прикачване на видеото.",
                }))
                return

            page.wait_for_timeout(3000)
            if dismiss_non_captcha_popups_fast(page, t0):
                safe_screenshot(page)
                print("__UPLOAD_RESULT__:" + json.dumps({
                    "ok": False,
                    "error": "TikTok изисква ръчна CAPTCHA проверка. Влезте ръчно в tiktok.com и обновете cookies.txt.",
                }))
                return
            dismiss_non_captcha_popups_fast(page, t0)

            has_custom_cover = bool(cover_path and os.path.exists(cover_path))

            def insert_multiline_caption(cap_text: str):
                lines = cap_text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
                for idx_ln, ln in enumerate(lines):
                    if ln:
                        page.keyboard.insert_text(ln)
                        if "#" in ln or "@" in ln:
                            page.wait_for_timeout(120)
                            page.keyboard.press("Escape")
                    if idx_ln < len(lines) - 1:
                        page.keyboard.press("Enter")
                page.wait_for_timeout(150)
                page.keyboard.press("Escape")

            def fill_caption(label: str = "first attempt") -> bool:
                try:
                    page.evaluate("""() => {
                        const box = document.querySelector('div[contenteditable="true"]');
                        if (box) { box.scrollIntoView({ block: 'center' }); box.focus(); box.click(); }
                    }""")
                    page.wait_for_timeout(250)
                    page.keyboard.press("Control+A")
                    page.keyboard.press("Backspace")
                    page.wait_for_timeout(200)
                    if description:
                        insert_multiline_caption(description)
                    log_step(t0, f"Caption filled ({label}, {len(description)} chars, {description.count(chr(10)) + 1} lines)!")
                    return True
                except Exception as exc:
                    log_step(t0, f"Caption note ({label}): {exc}")
                    return False

            caption_set = False
            if not has_custom_cover:
                log_step(t0, f"Setting caption ({len(description)} chars, {description.count(chr(10)) + 1} lines)...")
                caption_set = fill_caption("pre-upload")

            log_step(t0, "Waiting for upload to reach 100%...")
            upload_ready = False
            deadline = time.time() + 240
            last_pct_log = ""
            while time.time() < deadline:
                if dismiss_non_captcha_popups_fast(page, t0):
                    safe_screenshot(page)
                    print("__UPLOAD_RESULT__:" + json.dumps({
                        "ok": False,
                        "error": "TikTok изисква ръчна CAPTCHA проверка. Влезте в tiktok.com и обновете cookies.txt.",
                    }))
                    return

                if not has_custom_cover and not caption_set:
                    try:
                        caption_box.click(timeout=2000)
                        caption_set = fill_caption("retry")
                    except Exception:
                        pass

                state = page.evaluate("""() => {
                    const btn = document.querySelector('button[data-e2e="post_video_button"]');
                    const body = document.body.innerText || '';
                    const pctMatch = body.match(/Uploading\\s*\\d+%|Uploading\\.\\.\\./i);
                    const uploading = !!pctMatch;
                    const disabled = !btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true' || btn.getAttribute('data-disabled') === 'true';
                    const hasModal = !!document.querySelector('div.TUXModal-overlay[data-transition-status="open"]');
                    return { hasBtn: !!btn, disabled, uploading, hasModal, pctText: pctMatch ? pctMatch[0] : '' };
                }""")
                if state.get("pctText") and state["pctText"] != last_pct_log:
                    last_pct_log = state["pctText"]
                    log_step(t0, f"Upload status: {last_pct_log}")
                if state["hasBtn"] and not state["disabled"] and not state["uploading"] and not state["hasModal"]:
                    upload_ready = True
                    break
                page.wait_for_timeout(1200)

            if not upload_ready:
                safe_screenshot(page)
                log_step(t0, "Timed out waiting for upload ready state.")
                print("__UPLOAD_RESULT__:" + json.dumps({
                    "ok": False,
                    "error": "Видеото не завърши обработката в TikTok Studio в рамките на 240 секунди.",
                }))
                return

            if has_custom_cover:
                # Wait up to 18s for TikTok Studio's [data-e2e="cover_container"] img thumbnail to decode
                # before opening Edit cover so CoverEditor/FramePicker initializes stably.
                thumb_deadline = time.time() + 18.0
                while time.time() < thumb_deadline:
                    dismiss_non_captcha_popups_fast(page, t0)
                    thumb_width = page.evaluate("""() => {
                        const img = document.querySelector('[data-e2e="cover_container"] img');
                        return (img && img.complete && img.naturalWidth > 0) ? img.naturalWidth : 0;
                    }""") or 0
                    if thumb_width > 0:
                        log_step(t0, f"Initial cover thumbnail decoded on form (naturalWidth={thumb_width}).")
                        break
                    page.wait_for_timeout(600)

            # Attach custom 9:16 viral cover thumbnail (Edit cover -> Upload cover -> Save)
            cover_applied = False
            if has_custom_cover:
                cover_applied = apply_custom_cover(page, cover_path, t0)
                if not cover_applied:
                    log_step(t0, "First custom cover attempt did not confirm cleanly; retrying Edit cover once...")
                    force_close_cover_editor(page, t0)
                    dismiss_non_captcha_popups_fast(page, t0)
                    page.wait_for_timeout(1200)
                    cover_applied = apply_custom_cover(page, cover_path, t0)

            # Guarantee 100% that NO cover editor or Discard confirmation modal remains open before clicking Post!
            force_close_cover_editor(page, t0)
            dismiss_non_captcha_popups_fast(page, t0)

            if has_custom_cover and not cover_applied:
                safe_screenshot(page)
                log_step(t0, "ABORT GUARD: Custom cover failed to apply in TikTok Studio — refusing to publish cover-less video!")
                print("__UPLOAD_RESULT__:" + json.dumps({
                    "ok": False,
                    "coverFailed": True,
                    "dryRun": dry_run,
                    "coverApplied": False,
                    "error": "Корицата не успя да се прикачи в TikTok Studio (защита: видеото не бе публикувано без корица).",
                }))
                return

            # Fill caption AFTER CoverEditor Save so Amazer + CoverEditor don't share RAM with hashtag popovers
            if description and not caption_set:
                for cap_try in range(2):
                    if fill_caption(f"post-cover-{cap_try + 1}"):
                        caption_set = True
                        break
                    page.wait_for_timeout(500)

            # Explicitly verify & guarantee "High-quality uploads" switch is ON before posting!
            hq_state = page.evaluate("""() => {
                const labels = Array.from(document.querySelectorAll('div, span, label, p'));
                for (const el of labels) {
                    const txt = (el.innerText || '').trim().toLowerCase();
                    if (txt.startsWith('high-quality uploads') && txt.length < 120) {
                        const row = el.closest('div')?.parentElement || el.parentElement;
                        if (!row) continue;
                        const sw = row.querySelector('input[type="checkbox"], [role="switch"], button[aria-checked]');
                        if (sw) {
                            const isChecked = sw.tagName === 'INPUT' ? !!sw.checked : sw.getAttribute('aria-checked') === 'true';
                            if (!isChecked) {
                                sw.click();
                                return { found: true, wasOn: false, toggledOn: true };
                            }
                            return { found: true, wasOn: true, toggledOn: false };
                        }
                    }
                }
                return { found: false };
            }""")
            log_step(t0, f"High-quality uploads switch check: {hq_state}")

            visibility_ok = apply_visibility_setting(page, privacy_level, t0)
            if privacy_level == "SELF_ONLY" and not visibility_ok:
                safe_screenshot(page)
                log_step(t0, "ABORT GUARD: Could not verify 'Only you' (SELF_ONLY) visibility — refusing to post publicly!")
                print("__UPLOAD_RESULT__:" + json.dumps({
                    "ok": False,
                    "dryRun": dry_run,
                    "privacyApplied": "FAILED_SELF_ONLY_GUARD",
                    "error": "Защита: Не успяхме да превключим видимостта на 'Only you' (SELF_ONLY) — качването е спряно, за да не се публикува публично!",
                }))
                return
            effective_privacy = privacy_level
            if privacy_level == "PUBLIC_TO_EVERYONE" and not visibility_ok:
                safe_screenshot(page)
                log_step(t0, "ABORT GUARD: TikTok Studio visibility stayed stuck on 'Only you' while PUBLIC_TO_EVERYONE was requested!")
                print("__UPLOAD_RESULT__:" + json.dumps({
                    "ok": False,
                    "dryRun": dry_run,
                    "privacyApplied": "SELF_ONLY",
                    "error": "Защита: TikTok Studio остана на 'Only you' вместо 'Everyone' (PUBLIC_TO_EVERYONE) — качването е спряно, за да не се публикува скрито.",
                }))
                return

            disclosure_state = apply_content_disclosure_setting(
                page,
                disclose_commercial=disclose_commercial,
                brand_organic=brand_organic,
                brand_content=brand_content,
                ad_authorization=ad_authorization,
                only_show_as_ads=only_show_as_ads,
                t0=t0,
            )
            if disclose_commercial and not disclosure_state.get("ok"):
                safe_screenshot(page)
                log_step(
                    t0,
                    f"ABORT GUARD: Could not verify commercial disclosure settings ({disclosure_state}) — refusing to post undisclosed commercial ad!",
                )
                print("__UPLOAD_RESULT__:" + json.dumps({
                    "ok": False,
                    "dryRun": dry_run,
                    "privacyApplied": effective_privacy,
                    "disclosureApplied": disclosure_state,
                    "error": "Защита: Не успяхме да активираме 'Disclose post content → Your brand' в TikTok Studio — рекламата не бе публикувана без задължителното обозначение!",
                }))
                return
            if not disclose_commercial and disclosure_state.get("discloseCommercialContent"):
                safe_screenshot(page)
                log_step(
                    t0,
                    f"ABORT GUARD: Commercial disclosure stayed stuck ON for non-commercial video ({disclosure_state}) — aborting!",
                )
                print("__UPLOAD_RESULT__:" + json.dumps({
                    "ok": False,
                    "dryRun": dry_run,
                    "privacyApplied": effective_privacy,
                    "disclosureApplied": disclosure_state,
                    "error": "Защита: TikTok Studio остави 'Disclose post content' включено за некомерсиално видео — качването е спряно!",
                }))
                return

            if dry_run:
                safe_screenshot(page)
                log_step(
                    t0,
                    f"DRY RUN SUCCESS! Upload 100%, coverApplied={cover_applied}, privacy={effective_privacy}, "
                    f"disclosure={disclosure_state}, 0 modals, Post button enabled & clear!",
                )
                print("__UPLOAD_RESULT__:" + json.dumps({
                    "ok": True,
                    "dryRun": True,
                    "coverApplied": cover_applied,
                    "privacyApplied": effective_privacy,
                    "disclosureApplied": disclosure_state,
                    "firstCommentPosted": False,
                }))
                return

            log_step(t0, "Upload 100% & 0 modals! Clicking Post via Playwright locator + mouse/DOM fallback...")
            print("__POST_CLICKED__", flush=True)
            post_btn = page.locator('button[data-e2e="post_video_button"]').first
            try:
                post_btn.scroll_into_view_if_needed(timeout=4000)
                page.wait_for_timeout(250)
                post_btn.click(timeout=6000)
            except Exception as click_err:
                log_step(t0, f"Post locator click fallback ({click_err})")
                post_coords = page.evaluate("""() => {
                    const btn = document.querySelector('button[data-e2e="post_video_button"]');
                    if (!btn) return null;
                    btn.scrollIntoView({ block: 'center' });
                    const r = btn.getBoundingClientRect();
                    btn.click();
                    return r.width > 0 ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null;
                }""")
                if post_coords:
                    page.wait_for_timeout(300)
                    still_visible = page.evaluate("() => !!document.querySelector('button[data-e2e=\"post_video_button\"]')")
                    if still_visible:
                        page.mouse.click(post_coords["x"], post_coords["y"])

            confirmed = False
            confirm_deadline = time.time() + 45
            retried_post_click = False
            while time.time() < confirm_deadline:
                # Handle optional "Post now" / "Continue to post" confirmation modal dynamically during wait
                confirm_clicked = page.evaluate("""() => {
                    const targets = ['post now', 'continue to post', 'post anyway', 'agree and post', 'публикувай сега', 'продължи с публикуването'];
                    for (const b of Array.from(document.querySelectorAll('button'))) {
                        const t = (b.innerText || '').trim().toLowerCase();
                        if (targets.includes(t)) {
                            const r = b.getBoundingClientRect();
                            if (r.width > 0) { b.click(); return { label: t }; }
                        }
                    }
                    const dlgBtn = document.querySelector('div[role="dialog"] button[data-e2e="post_video_button"]');
                    if (dlgBtn) {
                        const r = dlgBtn.getBoundingClientRect();
                        if (r.width > 0) { dlgBtn.click(); return { label: 'dialog-post' }; }
                    }
                    return null;
                }""")
                if confirm_clicked:
                    log_step(t0, f"Clicked confirm modal button: {confirm_clicked.get('label')}")

                cur_url = page.url
                body_low = (page.evaluate("() => document.body.innerText || ''") or "").lower()
                if "verify to continue" in body_low or "drag the slider" in body_low:
                    safe_screenshot(page)
                    print("__UPLOAD_RESULT__:" + json.dumps({
                        "ok": False,
                        "error": "TikTok изисква ръчна CAPTCHA проверка при публикуване. Влезте в tiktok.com и обновете cookies.txt.",
                    }))
                    return
                if (
                    "/tiktokstudio/content" in cur_url
                    or "your video is being uploaded" in body_low
                    or "your video has been uploaded" in body_low
                    or "video published" in body_low
                    or "manage your posts" in body_low
                    or "upload another video" in body_low
                ):
                    confirmed = True
                    break

                # If still on upload page after 12s and Post button is still enabled & not loading, click Post one more time
                if not retried_post_click and (confirm_deadline - time.time()) < 33:
                    retried_post_click = True
                    still_enabled = page.evaluate("""() => {
                        const btn = document.querySelector('button[data-e2e="post_video_button"]');
                        if (!btn) return false;
                        const disabled = btn.disabled || btn.getAttribute('aria-disabled') === 'true' || btn.getAttribute('data-disabled') === 'true';
                        const loading = !!btn.querySelector('[class*="loading"]');
                        if (!disabled && !loading) { btn.click(); return true; }
                        return false;
                    }""")
                    if still_enabled:
                        log_step(t0, "Retried Post click once (button was still active).")

                page.wait_for_timeout(1200)

            safe_screenshot(page)
            if confirmed:
                fc_posted = post_first_comment_best_effort(page, first_comment, description, t0) if first_comment else False
                log_step(
                    t0,
                    f"SUCCESS! Video published to TikTok! (coverApplied={cover_applied}, privacy={privacy_level}, "
                    f"disclosure={disclosure_state}, firstComment={fc_posted})",
                )
                print("__UPLOAD_RESULT__:" + json.dumps({
                    "ok": True,
                    "coverApplied": cover_applied,
                    "privacyApplied": privacy_level,
                    "disclosureApplied": disclosure_state,
                    "firstCommentPosted": fc_posted,
                    "message": "Качено директно в TikTok (1080p с корица)!" if cover_applied else "Качено директно в TikTok (1080p)!",
                }))
            else:
                log_step(t0, f"Post clicked, no confirmation within 45s (URL: {page.url})")
                print("__UPLOAD_RESULT__:" + json.dumps({
                    "ok": False,
                    "disclosureApplied": disclosure_state,
                    "error": f"Бутонът Post беше натиснат, но TikTok не върна потвърждение за 45s (URL: {page.url}). Проверете @orhan.islam.",
                }))
        finally:
            browser.close()


if __name__ == "__main__":
    main()
