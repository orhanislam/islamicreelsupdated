import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  evaluateAutopilotScheduleTrigger,
  resolveAutopilotSlotTargetDate,
  resolveTikTokCommercialDisclosure,
} from "../autopilot.functions";
import { buildBulgarianScheduledIso, getBulgarianTime } from "../bulgarian-time";
import { inspectTikTokCookiesHealth } from "../fortress-guards";
import { computePayloadChecksumSha256 } from "../studio-db";
import {
  NUR_PAZAR_TIKTOK_DISCLOSURE_SETTINGS,
  resolveAutoRotatedNurCampaign,
} from "../../../scripts/run-nur-pazar-halal-ad";

let passed = 0;
async function test(name: string, fn: () => Promise<void> | void) {
  process.stdout.write(`  • ${name} ... `);
  await fn();
  passed++;
  console.log("OK");
}

async function main() {
  console.log("=== Package A Audit Regression Tests ===\n");

  await test("inspectTikTokCookiesHealth parses #HttpOnly_ Netscape auth cookies", async () => {
    const tmpFile = path.join(os.tmpdir(), `tt_health_test_${Date.now()}.txt`);
    const futureExp = Math.floor(Date.now() / 1000) + 30 * 86400;
    const raw = [
      "# Netscape HTTP Cookie File",
      `#HttpOnly_.tiktok.com\tTRUE\t/\tTRUE\t${futureExp}\tsessionid\tabc123xyz`,
      `#HttpOnly_.tiktok.com\tTRUE\t/\tTRUE\t${futureExp}\tsid_tt\tdef456uvw`,
      `.tiktok.com\tTRUE\t/\tFALSE\t${futureExp}\tttwid\tghi789rst`,
    ].join("\n");
    fs.writeFileSync(tmpFile, raw, "utf-8");
    try {
      const health = await inspectTikTokCookiesHealth(tmpFile);
      assert.equal(health.exists, true);
      assert.equal(health.validSessionFound, true, `Expected validSessionFound, got: ${JSON.stringify(health)}`);
      assert.equal(health.status, "healthy");
      assert.equal(health.cookieCount, 3);
    } finally {
      fs.rmSync(tmpFile, { force: true });
    }
  });

  await test("Python load_netscape_cookies parses #HttpOnly_ lines with httpOnly=True", () => {
    const tmpFile = path.join(os.tmpdir(), `tt_cookie_test_${Date.now()}.txt`);
    const futureExp = Math.floor(Date.now() / 1000) + 30 * 86400;
    fs.writeFileSync(
      tmpFile,
      [
        "# Netscape HTTP Cookie File",
        `#HttpOnly_.tiktok.com\tTRUE\t/\tTRUE\t${futureExp}\tsessionid\tsecret_sess`,
        `.tiktok.com\tTRUE\t/\tFALSE\t${futureExp}\tuid_tt\tpublic_uid`,
      ].join("\n"),
      "utf-8",
    );
    try {
      const out = execFileSync(
        "python3",
        [
          "-c",
          `import json, sys; sys.path.insert(0, 'scripts'); from tiktok_direct_upload import load_netscape_cookies; print(json.dumps(load_netscape_cookies(sys.argv[1])))`,
          tmpFile,
        ],
        { cwd: process.cwd(), encoding: "utf-8" },
      );
      const parsed = JSON.parse(out.trim());
      assert.equal(parsed.length, 2);
      const sess = parsed.find((c: any) => c.name === "sessionid");
      const uid = parsed.find((c: any) => c.name === "uid_tt");
      assert.ok(sess, "sessionid must not be dropped");
      assert.equal(sess.httpOnly, true);
      assert.equal(sess.domain, ".tiktok.com");
      assert.ok(uid);
      assert.equal(uid.httpOnly, false);
    } finally {
      fs.rmSync(tmpFile, { force: true });
    }
  });

  await test("computePayloadChecksumSha256 is invariant to PostgreSQL JSONB key reordering", async () => {
    const objA = {
      z: 1,
      a: { second: true, first: [1, { b: 2, a: 1 }] },
      m: "hello",
    };
    const objB = {
      a: { first: [1, { a: 1, b: 2 }], second: true },
      m: "hello",
      z: 1,
    };
    const hA = await computePayloadChecksumSha256(objA);
    const hB = await computePayloadChecksumSha256(objB);
    assert.equal(hA, hB);
    assert.equal(hA.length, 64);
  });

  await test("buildBulgarianScheduledIso resolves DST transition mornings accurately (Europe/Sofia)", () => {
    // Spring forward: 2026-03-29 03:00 EET (+02) -> 04:00 EEST (+03)
    const beforeSpring = buildBulgarianScheduledIso({ year: 2026, month: 3, day: 29, hour: 1, minute: 30 });
    assert.equal(beforeSpring, "2026-03-28T23:30:00.000Z");
    const afterSpring = buildBulgarianScheduledIso({ year: 2026, month: 3, day: 29, hour: 4, minute: 30 });
    assert.equal(afterSpring, "2026-03-29T01:30:00.000Z");

    // Fall back: 2026-10-25 04:00 EEST (+03) -> 03:00 EET (+02)
    const beforeFall = buildBulgarianScheduledIso({ year: 2026, month: 10, day: 25, hour: 1, minute: 30 });
    assert.equal(beforeFall, "2026-10-24T22:30:00.000Z");
    const afterFall = buildBulgarianScheduledIso({ year: 2026, month: 10, day: 25, hour: 5, minute: 30 });
    assert.equal(afterFall, "2026-10-25T03:30:00.000Z");
  });

  await test("resolveAutopilotSlotTargetDate subtracts 1 day on cross-midnight post-window (23:45 at 00:10)", () => {
    // 2026-04-06 00:10 Europe/Sofia (EEST = UTC+3 => 2026-04-05T21:10:00Z)
    const bgNow = getBulgarianTime(new Date("2026-04-05T21:10:00Z"));
    assert.equal(bgNow.dateKey, "2026-04-06");
    assert.equal(bgNow.timeHm, "00:10");

    const resolved = resolveAutopilotSlotTargetDate(bgNow, "23:45", 60, 45);
    assert.equal(resolved.isCrossMidnightPost, true);
    assert.equal(resolved.isCrossMidnightPrep, false);
    assert.equal(resolved.targetDateKey, "2026-04-05");
    assert.equal(resolved.postSlotKey, "2026-04-05_23:45");

    // Yesterday's already-completed slot must NOT double-fire at 00:10
    const decision = evaluateAutopilotScheduleTrigger({
      bgNow,
      scheduleTimes: ["23:45"],
      advanceMinutes: 60,
      completedSlots: ["2026-04-05_slot_23:45"],
    });
    assert.equal(decision, null);
  });

  await test("evaluateAutopilotScheduleTrigger handles advanceMinutes=0 without misclassifying post as prep", () => {
    // 2026-04-06 11:05 Europe/Sofia (UTC+3 => 08:05Z)
    const bgNow = getBulgarianTime(new Date("2026-04-06T08:05:00Z"));
    const decision = evaluateAutopilotScheduleTrigger({
      bgNow,
      scheduleTimes: ["11:00"],
      advanceMinutes: 0,
      completedSlots: [],
    });
    assert.ok(decision);
    assert.equal(decision.kind, "post");
    assert.equal(decision.slot, "11:00");
  });

  await test("resolveAutoRotatedNurCampaign stays stable across pre-render 15:40 and 16:00 target slot", () => {
    // 2026-04-06 15:40 Europe/Sofia (UTC+3 => 12:40Z) vs 16:00 Europe/Sofia (13:00Z)
    const preRender = resolveAutoRotatedNurCampaign(new Date("2026-04-06T12:40:00Z"), "16:00");
    const atSlot = resolveAutoRotatedNurCampaign(new Date("2026-04-06T13:00:00Z"), "16:00");
    const withoutTargetAt1540 = resolveAutoRotatedNurCampaign(new Date("2026-04-06T12:40:00Z"), "");
    assert.equal(preRender, atSlot);
    assert.equal(withoutTargetAt1540, atSlot);

    // Morning slot 10:00 vs afternoon slot 16:00 should rotate cleanly
    const morning = resolveAutoRotatedNurCampaign(new Date("2026-04-06T07:00:00Z"), "10:00");
    assert.notEqual(morning, atSlot);
  });

  await test("NUR_PAZAR_TIKTOK_DISCLOSURE_SETTINGS enables Disclose commercial content + Your brand only", () => {
    assert.deepEqual(NUR_PAZAR_TIKTOK_DISCLOSURE_SETTINGS, {
      disclose_commercial_content: true,
      brand_organic: true,
      brand_content: false,
      ad_authorization: false,
      only_show_as_ads: false,
    });
  });

  await test("resolveTikTokCommercialDisclosure enables Your brand for Nur Pazar ads and stays OFF for Da'wah", () => {
    const productShowcase = resolveTikTokCommercialDisclosure({
      isProductShowcase: true,
      title: "🛍️ Al-Rehab Choco Musk",
      caption: "Безалкохолен парфюм 6 ml",
    });
    assert.deepEqual(productShowcase, NUR_PAZAR_TIKTOK_DISCLOSURE_SETTINGS);

    const byUrl = resolveTikTokCommercialDisclosure({
      title: "Арабски муск",
      caption: "Поръчайте от nurpazar.com #нурпазар",
    });
    assert.deepEqual(byUrl, NUR_PAZAR_TIKTOK_DISCLOSURE_SETTINGS);

    const byHashtag = resolveTikTokCommercialDisclosure({
      title: "Парфюм",
      caption: "Нов аромат #нурпазар днес",
    });
    assert.deepEqual(byHashtag, NUR_PAZAR_TIKTOK_DISCLOSURE_SETTINGS);

    const dawah = resolveTikTokCommercialDisclosure({
      isProductShowcase: false,
      title: "[Сахих ал-Бухари #6340] Силата на искрената дуа",
      caption: "Търпението и упованието в Аллах Всевишният #ислям #дуа #българия",
    });
    assert.deepEqual(dawah, {
      disclose_commercial_content: false,
      brand_organic: false,
      brand_content: false,
      ad_authorization: false,
      only_show_as_ads: false,
    });
  });

  await test("Python TikTok uploader fails closed when --disclose-commercial lacks --brand-organic/--brand-content", () => {
    const out = execFileSync(
      "python3",
      [
        "scripts/tiktok_direct_upload.py",
        "/tmp/nonexistent.mp4",
        "test",
        "/tmp/nonexistent_cookies.txt",
        "1",
        "--disclose-commercial",
        "--dry-run",
      ],
      { cwd: process.cwd(), encoding: "utf-8" },
    );
    const line = out.split("\n").find((l) => l.startsWith("__UPLOAD_RESULT__:"));
    assert.ok(line, `Expected __UPLOAD_RESULT__ JSON, got: ${out}`);
    const parsed = JSON.parse(line.split("__UPLOAD_RESULT__:")[1]);
    assert.equal(parsed.ok, false);
    assert.match(String(parsed.error || ""), /brand-organic|brand-content/i);
  });

  await test("Python split_caption_body_and_hashtags preserves Hadith #42 in body and extracts deduplicated hashtags", () => {
    const sample = [
      "✨ КОГАТО ГРЕХОВЕТЕ СТИГНАТ ДО НЕБЕСАТА | 40 Хадиса на ан-Науауи #42 📜",
      "",
      "📜 40 Хадиса на ан-Навауи #42: „Аллах Всевишният рече...“",
      "",
      "#хадис #сунна #ислямбългария #ИслямБГ #покой #дуа #хадис",
    ].join("\n");
    const out = execFileSync(
      "python3",
      [
        "-c",
        `import json, sys; sys.path.insert(0, 'scripts'); from tiktok_direct_upload import split_caption_body_and_hashtags; body, tags = split_caption_body_and_hashtags(sys.argv[1]); print(json.dumps({"body": body, "tags": tags}, ensure_ascii=False))`,
        sample,
      ],
      { cwd: process.cwd(), encoding: "utf-8" },
    );
    const res = JSON.parse(out.trim());
    assert.ok(res.body.includes("#42"), `Expected Hadith #42 preserved in body, got: ${res.body}`);
    assert.ok(!res.body.includes("#хадис"), `Expected word hashtags stripped from body, got: ${res.body}`);
    assert.deepEqual(res.tags, ["#хадис", "#сунна", "#ислямбългария", "#ИслямБГ", "#покой", "#дуа"]);
  });

  console.log(`\n✅ Package A tests passed: ${passed}/${passed}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
