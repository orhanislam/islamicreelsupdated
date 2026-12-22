"""
FastAPI Microservice wrapping wkaisertexas/tiktok-uploader (Playwright).
Runs locally on 127.0.0.1:8787 behind PM2 (`tiktok-uploader-api`).

Endpoints:
- GET  /health            -> status & whether tiktok_cookies.txt is configured
- POST /api/cookies       -> saves user-exported Netscape cookies.txt (chmod 600)
- POST /api/upload-tiktok -> uploads local MP4 (or downloaded URL) + description to TikTok
"""
import asyncio
import base64
import json
import os
import re
import signal
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

SECRETS_DIR = Path(
    os.environ.get("ISLAMIC_REELS_SECRETS_DIR", str(Path.home() / ".islamicreels_secrets"))
)
COOKIES_PATH = SECRETS_DIR / "tiktok_cookies.txt"
LEGACY_COOKIES_PATH = (
    Path(os.environ.get("ISLAMIC_REELS_JOBS_DIR", str(Path.home() / ".islamicreels_jobs")))
    / "tiktok_cookies.txt"
)

# Auto-migrate legacy cookies file if present outside secrets dir
if not COOKIES_PATH.exists() and LEGACY_COOKIES_PATH.exists():
    try:
        SECRETS_DIR.mkdir(parents=True, exist_ok=True)
        os.chmod(SECRETS_DIR, 0o700)
        COOKIES_PATH.write_bytes(LEGACY_COOKIES_PATH.read_bytes())
        os.chmod(COOKIES_PATH, 0o600)
    except Exception:
        pass

app = FastAPI(title="Islamic Reels Direct TikTok Uploader API")
upload_lock = asyncio.Lock()


class CookiesPayload(BaseModel):
    cookies_content: str


class UploadPayload(BaseModel):
    video_path: Optional[str] = None
    video_url: Optional[str] = None
    cover_path: Optional[str] = None
    cover_data_url: Optional[str] = None
    description: str = ""
    privacy_level: str = "SELF_ONLY"
    first_comment: str = ""
    headless: bool = True
    disclose_commercial_content: bool = False
    brand_organic: bool = False
    brand_content: bool = False
    ad_authorization: bool = False
    only_show_as_ads: bool = False


def _json_cookies_to_netscape(raw: str) -> Optional[str]:
    """Converts JSON cookie arrays (from browser extensions) to Netscape cookies.txt format."""
    try:
        items = json.loads(raw)
        if not isinstance(items, list):
            return None
        lines = ["# Netscape HTTP Cookie File"]
        for c in items:
            if not isinstance(c, dict) or not c.get("name"):
                continue
            domain = str(c.get("domain") or ".tiktok.com")
            include_sub = "TRUE" if domain.startswith(".") else "FALSE"
            path = str(c.get("path") or "/")
            secure = "TRUE" if c.get("secure", True) else "FALSE"
            exp = int(float(c.get("expirationDate") or c.get("expiry") or 1893456000))
            name = str(c["name"])
            val = str(c.get("value") or "")
            lines.append(f"{domain}\t{include_sub}\t{path}\t{secure}\t{exp}\t{name}\t{val}")
        return "\n".join(lines) + "\n" if len(lines) > 1 else None
    except Exception:
        return None


@app.get("/health")
def health():
    has_cookies = COOKIES_PATH.exists() and COOKIES_PATH.stat().st_size > 50
    return {
        "ok": True,
        "hasCookies": has_cookies,
        "cookiesPath": str(COOKIES_PATH),
        "cookieSizeBytes": COOKIES_PATH.stat().st_size if COOKIES_PATH.exists() else 0,
    }


@app.post("/api/cookies")
def save_cookies(payload: CookiesPayload):
    raw = (payload.cookies_content or "").strip()
    if len(raw) < 40:
        raise HTTPException(status_code=400, detail="Cookies съдържанието е твърде кратко или празно.")

    netscape_txt = _json_cookies_to_netscape(raw) if raw.startswith("[") else raw
    if not netscape_txt or ("tiktok.com" not in netscape_txt and "sessionid" not in netscape_txt):
        raise HTTPException(
            status_code=400,
            detail="Невалиден TikTok cookies файл. Експортирайте cookies от tiktok.com (Netscape cookies.txt или JSON).",
        )

    SECRETS_DIR.mkdir(parents=True, exist_ok=True)
    os.chmod(SECRETS_DIR, 0o700)
    COOKIES_PATH.write_text(netscape_txt.rstrip() + "\n", encoding="utf-8")
    os.chmod(COOKIES_PATH, 0o600)
    return {"ok": True, "cookieSizeBytes": COOKIES_PATH.stat().st_size}


@app.post("/api/upload-tiktok")
async def upload_tiktok(payload: UploadPayload):
    if not COOKIES_PATH.exists() or COOKIES_PATH.stat().st_size < 50:
        return {
            "ok": False,
            "needsCookies": True,
            "error": "Липсват TikTok cookies. Поставете вашия cookies.txt файл от менюто 'TikTok Cookies' в Изтегляния.",
        }

    tmp_downloaded: Optional[str] = None
    tmp_cover: Optional[str] = None
    target_video = payload.video_path

    if not target_video and payload.video_url:
        fd, tmp_downloaded = tempfile.mkstemp(suffix=".mp4", prefix="tiktok_dl_")
        os.close(fd)
        urllib.request.urlretrieve(payload.video_url, tmp_downloaded)
        target_video = tmp_downloaded

    if not target_video or not os.path.exists(target_video):
        return {"ok": False, "error": f"MP4 файлът не е намерен: {target_video}"}

    target_cover: Optional[str] = None
    if payload.cover_path and os.path.exists(payload.cover_path) and os.path.getsize(payload.cover_path) > 1024:
        target_cover = payload.cover_path
    elif payload.cover_data_url and "," in payload.cover_data_url:
        try:
            b64_part = payload.cover_data_url.split(",", 1)[1]
            raw_bytes = base64.b64decode(b64_part)
            if len(raw_bytes) > 1024:
                fd, tmp_cover = tempfile.mkstemp(suffix=".jpg", prefix="tiktok_cover_")
                os.close(fd)
                with open(tmp_cover, "wb") as cf:
                    cf.write(raw_bytes)
                target_cover = tmp_cover
        except Exception as cov_err:
            print(f"[tiktok-uploader-api] Cover data_url decode warning: {cov_err}", flush=True)

    # Preserve multi-paragraph separation between TikTok SEO Title, Description blocks, and Hashtags!
    # Normalize horizontal spaces per line ONLY (never flatten \n\n into a single run-on line!).
    raw_desc = (payload.description or "").replace("\r\n", "\n").replace("\r", "\n").strip()
    hashtags = []
    seen_tags = set()
    # Match real word hashtags only (never strip Hadith numbers like #1893 or #6018!)
    hashtag_re = r"#[A-Za-z\u0400-\u04FF][\w\u0400-\u04FF]*"
    for tg in re.findall(hashtag_re, raw_desc):
        low = tg.lower()
        if low not in seen_tags:
            seen_tags.add(low)
            hashtags.append(tg)
            if len(hashtags) >= 8:
                break

    body_without_tags = re.sub(hashtag_re, "", raw_desc)
    cleaned_lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in body_without_tags.split("\n")]
    body_paragraphs = re.sub(r"\n{3,}", "\n\n", "\n".join(cleaned_lines)).strip()

    # If the incoming text had no blank-line separation after line 1 (Title), enforce clear separation!
    if body_paragraphs and "\n\n" not in body_paragraphs and "\n" in body_paragraphs:
        first_ln, rest_ln = body_paragraphs.split("\n", 1)
        body_paragraphs = f"{first_ln.strip()}\n\n✦ ✦ ✦\n\n{rest_ln.strip()}"

    tags_line = " ".join(hashtags)
    max_body_len = max(200, 2190 - (len(tags_line) + 2 if tags_line else 0))
    body_paragraphs = body_paragraphs[:max_body_len].strip()
    desc = f"{body_paragraphs}\n\n{tags_line}".strip() if tags_line else body_paragraphs

    if payload.disclose_commercial_content and not (payload.brand_organic or payload.brand_content):
        return {
            "ok": False,
            "error": "Невалидна настройка за рекламно съдържание: при disclose_commercial_content=True трябва brand_organic=True или brand_content=True.",
        }

    async with upload_lock:
        proc = None
        try:
            script_path = str(Path(__file__).resolve().parent / "tiktok_direct_upload.py")
            cmd_args = [
                sys.executable,
                script_path,
                str(target_video),
                desc,
                str(COOKIES_PATH),
                "1" if payload.headless else "0",
                "--privacy",
                str(payload.privacy_level or "SELF_ONLY"),
            ]
            if target_cover:
                cmd_args.extend(["--cover", str(target_cover)])
            if (payload.first_comment or "").strip():
                cmd_args.extend(["--first-comment", payload.first_comment.strip()])
            if payload.disclose_commercial_content:
                cmd_args.append("--disclose-commercial")
                if payload.brand_organic:
                    cmd_args.append("--brand-organic")
                if payload.brand_content:
                    cmd_args.append("--brand-content")
                if payload.ad_authorization:
                    cmd_args.append("--ad-authorization")
                if payload.only_show_as_ads:
                    cmd_args.append("--only-show-as-ads")
            proc = await asyncio.create_subprocess_exec(
                *cmd_args,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                start_new_session=True,
            )
            upload_timeout_sec = max(60, int(os.environ.get("TIKTOK_UPLOAD_TIMEOUT_SEC", "300")))
            stdout_chunks: list[bytes] = []
            stderr_chunks: list[bytes] = []

            async def _drain(stream, bucket: list[bytes]):
                if not stream:
                    return
                while True:
                    chunk = await stream.readline()
                    if not chunk:
                        break
                    bucket.append(chunk)

            drain_out = asyncio.create_task(_drain(proc.stdout, stdout_chunks))
            drain_err = asyncio.create_task(_drain(proc.stderr, stderr_chunks))
            try:
                await asyncio.wait_for(
                    asyncio.gather(proc.wait(), drain_out, drain_err),
                    timeout=upload_timeout_sec,
                )
            except asyncio.TimeoutError:
                try:
                    os.killpg(proc.pid, signal.SIGKILL)
                except Exception:
                    proc.kill()
                try:
                    await asyncio.wait_for(proc.wait(), timeout=5)
                except Exception:
                    pass
                for t_task in (drain_out, drain_err):
                    if not t_task.done():
                        t_task.cancel()
                partial_out = b"".join(stdout_chunks).decode("utf-8", "replace")
                if "__POST_CLICKED__" in partial_out:
                    return {
                        "ok": False,
                        "error": (
                            f"Бутонът Post беше натиснат, но качването в TikTok превиши лимита от "
                            f"{upload_timeout_sec}s (timeout) — спирам повторен опит за да няма дублиране."
                        ),
                    }
                return {
                    "ok": False,
                    "error": f"Качването в TikTok превиши лимита от {upload_timeout_sec}s (timeout).",
                }

            out_txt = b"".join(stdout_chunks).decode("utf-8", "replace")
            err_txt = b"".join(stderr_chunks).decode("utf-8", "replace")
            if out_txt.strip():
                print("[tiktok-direct STDOUT]", out_txt[-3000:], flush=True)
            if err_txt.strip():
                print("[tiktok-direct STDERR]", err_txt[-1200:], file=sys.stderr, flush=True)

            for line in out_txt.splitlines():
                if line.startswith("__UPLOAD_RESULT__:"):
                    try:
                        parsed = json.loads(line.split("__UPLOAD_RESULT__:", 1)[1])
                        if isinstance(parsed, dict):
                            return parsed
                    except Exception:
                        pass

            combined = (err_txt or out_txt).strip()
            return {"ok": False, "error": f"Грешка при директно качване: {combined[-350:] or 'неизвестен отговор'}"}
        except Exception as exc:
            err_msg = str(exc)
            if "captcha" in err_msg.lower() or "verify" in err_msg.lower():
                return {
                    "ok": False,
                    "error": "TikTok изисква ръчна CAPTCHA/проверка. Моля влезте ръчно в TikTok от браузъра си и обновете cookies.txt.",
                }
            return {"ok": False, "error": f"Грешка при директно качване: {err_msg[:300]}"}
        finally:
            if proc is not None and proc.returncode is None:
                try:
                    os.killpg(proc.pid, signal.SIGKILL)
                except Exception:
                    pass
            # Guarantee zero lingering headless Playwright Chrome processes on VPS
            try:
                subprocess.run(
                    ["pkill", "-9", "-f", "playwright_chromiumdev_profile"],
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    timeout=5,
                )
            except Exception:
                pass
            if tmp_downloaded and os.path.exists(tmp_downloaded):
                try:
                    os.remove(tmp_downloaded)
                except Exception:
                    pass
            if tmp_cover and os.path.exists(tmp_cover):
                try:
                    os.remove(tmp_cover)
                except Exception:
                    pass
