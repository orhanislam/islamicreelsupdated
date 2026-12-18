import assert from "node:assert/strict";
import {
  formatGeminiUsageSummaryBg,
  geminiChat,
  geminiImageAnalysis,
  getGeminiServiceTier,
  getGeminiUsageSummary,
  postGeminiGenerateContentWithFlexFallback,
  resetGeminiUsageSummary,
} from "../gemini";
import { clearModelResolverCacheForTests } from "../model-resolver";

function makeJsonResponse(
  status: number,
  body: any,
  headers?: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...(headers || {}) },
  });
}

async function runTests() {
  const origFetch = globalThis.fetch;
  const origKey = process.env.GEMINI_API_KEY;
  const origTier = process.env.GEMINI_SERVICE_TIER;
  const origNodeEnv = process.env.NODE_ENV;

  process.env.GEMINI_API_KEY = "test-key-flex-verify";
  process.env.NODE_ENV = "test";
  delete process.env.GEMINI_SERVICE_TIER;
  clearModelResolverCacheForTests();

  try {
    // 1. Default tier is "flex"; env override to "standard" works
    assert.equal(getGeminiServiceTier(), "flex", "Default Gemini service tier must be flex");
    process.env.GEMINI_SERVICE_TIER = "standard";
    assert.equal(getGeminiServiceTier(), "standard");
    delete process.env.GEMINI_SERVICE_TIER;

    // 2. Flex succeeds on first try -> sends serviceTier: "flex", does NOT retry standard, records 50% savings
    resetGeminiUsageSummary();
    const calls1: Array<{ url: string; body: any }> = [];
    globalThis.fetch = (async (url: any, init: any) => {
      const parsed = JSON.parse(String(init?.body || "{}"));
      calls1.push({ url: String(url), body: parsed });
      return makeJsonResponse(
        200,
        {
          candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }],
          usageMetadata: {
            promptTokenCount: 10_000,
            cachedContentTokenCount: 0,
            candidatesTokenCount: 1_000,
            thoughtsTokenCount: 1_000,
            serviceTier: "flex",
          },
        },
        { "x-gemini-service-tier": "flex" },
      );
    }) as any;

    const chatOut = await geminiChat(
      "gemini-4-hydrogen",
      [{ role: "user", content: "Test flex" }],
      true,
    );
    assert.equal(chatOut, '{"ok":true}');
    assert.equal(calls1.length, 1, "Flex 200 OK must not issue a second request");
    assert.equal(calls1[0].body.serviceTier, "flex");

    const sum1 = getGeminiUsageSummary();
    assert.equal(sum1.totalCalls, 1);
    assert.equal(sum1.flexCalls, 1);
    assert.equal(sum1.standardCalls, 0);
    // Standard hydrogen: 10k * $1.50/1M ($0.015) + 2k * $7.50/1M ($0.015) = $0.030 -> Flex = $0.015, saved = $0.015
    assert.ok(
      Math.abs(sum1.totalUsd - 0.015) < 0.0001,
      `Expected Flex cost $0.015, got $${sum1.totalUsd}`,
    );
    assert.ok(
      Math.abs(sum1.savedByFlexUsd - 0.015) < 0.0001,
      `Expected Flex savings $0.015, got $${sum1.savedByFlexUsd}`,
    );
    assert.ok(formatGeminiUsageSummaryBg().includes("flex=1"));
    console.log("✅ 1/5: Default Flex tier + 50% cost & telemetry verified.");

    // 3. Flex returns 503 -> immediately retries SAME model on Standard (no serviceTier), zero model downgrade
    resetGeminiUsageSummary();
    const calls2: Array<{ url: string; body: any }> = [];
    globalThis.fetch = (async (url: any, init: any) => {
      const parsed = JSON.parse(String(init?.body || "{}"));
      calls2.push({ url: String(url), body: parsed });
      if (parsed.serviceTier === "flex") {
        return makeJsonResponse(503, { error: { message: "Flex capacity full" } });
      }
      return makeJsonResponse(
        200,
        {
          candidates: [{ content: { parts: [{ text: "fallback-standard-ok" }] } }],
          usageMetadata: {
            promptTokenCount: 1_000,
            candidatesTokenCount: 100,
            thoughtsTokenCount: 0,
          },
        },
        { "x-gemini-service-tier": "standard" },
      );
    }) as any;

    const visOut = await geminiImageAnalysis(
      [{ base64: "AAAA", mimeType: "image/jpeg" }],
      "Check image",
    );
    assert.equal(visOut, "fallback-standard-ok");
    assert.equal(calls2.length, 2, "Should attempt Flex once then Standard on same model");
    assert.equal(calls2[0].url, calls2[1].url, "Must fall back to Standard on the EXACT same model");
    assert.equal(calls2[0].body.serviceTier, "flex");
    assert.equal(calls2[1].body.serviceTier, undefined);
    const sum2 = getGeminiUsageSummary();
    assert.equal(sum2.flexCalls, 0);
    assert.equal(sum2.standardCalls, 1);
    assert.equal(sum2.savedByFlexUsd, 0);
    console.log("✅ 2/5: 503 on Flex -> instant same-model fallback to Standard verified.");

    // 4. Flex times out / network error -> falls back to Standard on same model
    const calls3: Array<{ body: any }> = [];
    globalThis.fetch = (async (_url: any, init: any) => {
      const parsed = JSON.parse(String(init?.body || "{}"));
      calls3.push({ body: parsed });
      if (parsed.serviceTier === "flex") {
        throw new Error("Simulated network timeout");
      }
      return makeJsonResponse(200, { ok: true }, { "x-gemini-service-tier": "standard" });
    }) as any;

    const fbRes = await postGeminiGenerateContentWithFlexFallback({
      model: "gemini-4-carbon",
      apiKey: "test-key",
      body: { contents: [{ parts: [{ text: "hi" }] }] },
      timeoutMs: 2000,
    });
    assert.equal(fbRes.requestedTier, "standard");
    assert.equal(fbRes.res?.status, 200);
    assert.equal(calls3.length, 2);
    assert.equal(calls3[0].body.serviceTier, "flex");
    assert.equal(calls3[1].body.serviceTier, undefined);
    console.log("✅ 3/5: Network error/timeout on Flex -> instant fallback to Standard verified.");

    // 5. HTTP 402 (depleted credits) fails fast without redundant Standard retry
    const calls4: Array<{ body: any }> = [];
    globalThis.fetch = (async (_url: any, init: any) => {
      calls4.push({ body: JSON.parse(String(init?.body || "{}")) });
      return makeJsonResponse(402, { error: { message: "Credits depleted" } });
    }) as any;

    const res402 = await postGeminiGenerateContentWithFlexFallback({
      model: "gemini-4-hydrogen",
      apiKey: "test-key",
      body: { contents: [{ parts: [{ text: "hi" }] }] },
      timeoutMs: 2000,
    });
    assert.equal(res402.res?.status, 402);
    assert.equal(calls4.length, 1, "HTTP 402 must fail fast without retrying Standard");
    console.log("✅ 4/5: HTTP 402 fail-fast verified.");

    // 6. Explicit GEMINI_SERVICE_TIER=standard skips Flex completely
    process.env.GEMINI_SERVICE_TIER = "standard";
    const calls5: Array<{ body: any }> = [];
    globalThis.fetch = (async (_url: any, init: any) => {
      calls5.push({ body: JSON.parse(String(init?.body || "{}")) });
      return makeJsonResponse(200, { ok: true });
    }) as any;
    const stdRes = await postGeminiGenerateContentWithFlexFallback({
      model: "gemini-4-hydrogen",
      apiKey: "test-key",
      body: { contents: [{ parts: [{ text: "hi" }] }] },
      timeoutMs: 2000,
    });
    assert.equal(stdRes.requestedTier, "standard");
    assert.equal(calls5.length, 1);
    assert.equal(calls5[0].body.serviceTier, undefined);
    console.log("✅ 5/7: GEMINI_SERVICE_TIER=standard override verified.");

    // 7. Per-model Flex circuit breaker: 2 consecutive 503s pause Flex for that model only
    delete process.env.GEMINI_SERVICE_TIER;
    resetGeminiUsageSummary();
    const calls6: Array<{ url: string; body: any }> = [];
    globalThis.fetch = (async (url: any, init: any) => {
      const parsed = JSON.parse(String(init?.body || "{}"));
      calls6.push({ url: String(url), body: parsed });
      if (String(url).includes("gemini-4-hydrogen") && parsed.serviceTier === "flex") {
        return makeJsonResponse(503, { error: { message: "Flex overloaded" } });
      }
      return makeJsonResponse(200, { ok: true });
    }) as any;

    // Calls 1 & 2 hit Flex 503 -> fallback to Standard (4 total fetch calls)
    await postGeminiGenerateContentWithFlexFallback({
      model: "gemini-4-hydrogen",
      apiKey: "test-key",
      body: { contents: [{ parts: [{ text: "1" }] }] },
      timeoutMs: 2000,
    });
    await postGeminiGenerateContentWithFlexFallback({
      model: "gemini-4-hydrogen",
      apiKey: "test-key",
      body: { contents: [{ parts: [{ text: "2" }] }] },
      timeoutMs: 2000,
    });
    assert.equal(calls6.length, 4, "First two 503s should try Flex then Standard");

    // Call 3 on same model must bypass Flex completely (only 1 fetch, standard directly)
    const call3Res = await postGeminiGenerateContentWithFlexFallback({
      model: "gemini-4-hydrogen",
      apiKey: "test-key",
      body: { contents: [{ parts: [{ text: "3" }] }] },
      timeoutMs: 2000,
    });
    assert.equal(call3Res.requestedTier, "standard");
    assert.equal(calls6.length, 5, "Circuit-open model must skip Flex and issue only 1 Standard request");
    assert.equal(calls6[4].body.serviceTier, undefined);

    // Different model (e.g. TTS) must STILL use Flex and save 50%
    const ttsRes = await postGeminiGenerateContentWithFlexFallback({
      model: "gemini-3.8-flash-tts",
      apiKey: "test-key",
      body: { contents: [{ parts: [{ text: "tts" }] }] },
      timeoutMs: 2000,
    });
    assert.equal(ttsRes.requestedTier, "flex", "Circuit breaker must be per-model, leaving TTS Flex active");
    assert.equal(calls6.length, 6);
    assert.equal(calls6[5].body.serviceTier, "flex");
    console.log("✅ 6/7: Per-model Flex circuit breaker on repeated 503s verified.");

    // 8. Single Flex timeout opens circuit immediately for that model
    resetGeminiUsageSummary();
    const calls7: Array<{ body: any }> = [];
    globalThis.fetch = (async (_url: any, init: any) => {
      const parsed = JSON.parse(String(init?.body || "{}"));
      calls7.push({ body: parsed });
      if (parsed.serviceTier === "flex") {
        // Wait until AbortController aborts the Flex request
        return new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => reject(new Error("aborted")));
        });
      }
      return makeJsonResponse(200, { ok: true });
    }) as any;

    const to1 = await postGeminiGenerateContentWithFlexFallback({
      model: "gemini-4-carbon",
      apiKey: "test-key",
      body: { contents: [{ parts: [{ text: "slow" }] }] },
      timeoutMs: 1000,
      flexTimeoutMs: 1000,
    });
    assert.equal(to1.requestedTier, "standard");
    assert.equal(calls7.length, 2, "First timeout should try Flex then Standard");

    const to2 = await postGeminiGenerateContentWithFlexFallback({
      model: "gemini-4-carbon",
      apiKey: "test-key",
      body: { contents: [{ parts: [{ text: "next" }] }] },
      timeoutMs: 1000,
      flexTimeoutMs: 1000,
    });
    assert.equal(to2.requestedTier, "standard");
    assert.equal(calls7.length, 3, "After a Flex timeout, next call on same model must go directly to Standard");
    assert.equal(calls7[2].body.serviceTier, undefined);
    console.log("✅ 7/7: Per-model Flex circuit breaker on timeout verified.");

    console.log("\n🎉 ALL GEMINI FLEX TIER TESTS PASSED!");
  } finally {
    globalThis.fetch = origFetch;
    if (origKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = origKey;
    if (origTier === undefined) delete process.env.GEMINI_SERVICE_TIER;
    else process.env.GEMINI_SERVICE_TIER = origTier;
    if (origNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = origNodeEnv;
    resetGeminiUsageSummary();
    clearModelResolverCacheForTests();
  }
}

runTests().catch((err) => {
  console.error("❌ Test failed:", err);
  process.exit(1);
});
