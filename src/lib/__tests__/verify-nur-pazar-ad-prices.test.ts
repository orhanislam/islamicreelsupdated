/**
 * Нур Пазар — ценови тест на рекламите: всяка цена в глас, надпис, описание, коментар и
 * автоматичен отговор трябва да съвпада с реалните цени в nurpazar.com.
 *
 * Run: NUR_PAZAR_PRICING_OFFLINE=1 npx tsx src/lib/__tests__/verify-nur-pazar-ad-prices.test.ts
 */
import assert from "node:assert/strict";
import { HALAL_PRODUCT_PRESETS } from "../halal-product-studio.functions";
import {
  NUR_PAZAR_AD_CAMPAIGNS,
  buildNurPazarHalalAdScriptPlan,
} from "../nur-pazar-halal-ad";
import {
  NUR_PAZAR_STATIC_PRICING,
  auditNurPazarAdPrices,
  eurToBulgarianWords,
  extractNurPazarMoneyMentions,
  parseNurPazarSiteAppJs,
  type NurPazarPricingSnapshot,
} from "../nur-pazar-pricing";
import { DEFAULT_SHOP_AUTO_REPLY_RULES } from "../tiktok-shop-auto-reply.functions";

const SAMPLE_SITE_JS = `
  const BGN_PER_EUR = 1.95583;
  const PRODUCT_DISCOUNT_EUR = 1;
  const EXTRA_ITEM_CART_DISCOUNT_EUR = 2;
  const DEFAULT_PRODUCTS = [
    {
      id: "al-rehab-choco-musk",
      type: "perfume",
      name: "Al-Rehab Choco Musk (Шоко Муск)",
      oldPriceEur: 10,
      priceEur: 9,
    },
    {
      id: "rug-cream-copper-gold",
      type: "rug",
      featuredShowcase: true,
      oldPriceEur: 15,
      priceEur: 14,
    },
  ];`;

async function run() {
  process.env.NUR_PAZAR_PRICING_OFFLINE = "1";
  const savedKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const snap = NUR_PAZAR_STATIC_PRICING;

  try {
    // 1. Site parser reads real prices + discounts from nurpazar.com/app.js
    const parsed = parseNurPazarSiteAppJs(SAMPLE_SITE_JS);
    assert.equal(parsed.productDiscountEur, 1);
    assert.equal(parsed.extraItemDiscountEur, 2);
    assert.deepEqual(
      parsed.products.map((p) => [p.id, p.type, p.priceEur, p.oldPriceEur]),
      [
        ["al-rehab-choco-musk", "perfume", 9, 10],
        ["rug-cream-copper-gold", "rug", 14, 15],
      ],
    );
    assert.equal(snap.byType.perfume.priceEur, 9);
    assert.equal(snap.byType.rug.priceEur, 14);
    assert.equal(snap.extraItemDiscountEur, 2);
    console.log("✅ 1/7 Парсерът чете реалните цени от сайта (9 € / 14 € / −2 €).");

    // 2. Price detector (digits + Bulgarian words, EUR + BGN)
    const m = extractNurPazarMoneyMentions(
      "Само за девет евро вместо десет евро. Килим 14.00 € (27.38 лв.) и −2 € отстъпка. Четиринайсет евро и петдесет цента.",
    );
    assert.deepEqual(
      m.map((x) => `${x.amount}${x.currency}`),
      ["9EUR", "10EUR", "14EUR", "27.38BGN", "2EUR", "14.5EUR"],
    );
    assert.equal(auditNurPazarAdPrices("на цена десет евро.", snap).valid, false, "старата цена сама е грешна");
    assert.equal(auditNurPazarAdPrices("Муск 10 € | Килими 15 €", snap).valid, false);
    assert.equal(auditNurPazarAdPrices("само петнадесет евро", snap).valid, false);
    assert.equal(auditNurPazarAdPrices("тридесет и девет евро", snap).valid, false);
    assert.equal(auditNurPazarAdPrices("девет евро вместо десет евро", snap).valid, true);
    assert.equal(
      auditNurPazarAdPrices("килимът е седемдесет на сто и десет сантиметра", snap, {
        requireTypes: ["rug"],
      }).valid,
      false,
      "размерът не е цена → липсва цената на килима",
    );
    console.log("✅ 2/7 Ценовата защита хваща всяка грешна/стара цена (цифри и думи).");

    // 3. Every campaign label / headline / product sentence uses the real prices
    for (const c of NUR_PAZAR_AD_CAMPAIGNS) {
      const blob = [c.labelBg, c.topHeadlineBg, ...c.defaultStoryBeatsBg, ...c.defaultProductBeatsBg].join("\n");
      assert.ok(!/\{[A-Z_]+\}/.test(blob), `Непопълнен ценови placeholder в ${c.id}: ${blob}`);
      const res = auditNurPazarAdPrices(blob, snap);
      assert.ok(res.valid, `${c.id}: ${res.violations.join("; ")}`);
    }
    console.log(`✅ 3/7 Всички ${NUR_PAZAR_AD_CAMPAIGNS.length} кампании показват реалните цени в заглавия и изречения.`);

    // 4. Full offline plans: spoken script, caption & pinned comment are price-correct
    for (const c of NUR_PAZAR_AD_CAMPAIGNS) {
      const plan = await buildNurPazarHalalAdScriptPlan({ campaignId: c.id, pricing: snap });
      const types = plan.priceTypes;
      const spoken = auditNurPazarAdPrices(plan.productBeatsBg.join(" "), snap, { requireTypes: types });
      assert.ok(spoken.valid, `${c.id} глас: ${spoken.violations.join("; ")}`);
      for (const t of types) {
        assert.ok(
          plan.fullSpokenScriptBg.includes(eurToBulgarianWords(snap.byType[t].priceEur)),
          `${c.id}: гласът трябва да казва „${eurToBulgarianWords(snap.byType[t].priceEur)}“`,
        );
      }
      assert.ok(plan.fullSpokenScriptBg.includes("две евро отстъпка"), `${c.id}: липсва промоцията −2 €`);
      assert.ok(auditNurPazarAdPrices(plan.captionBg, snap).valid, `${c.id} описание`);
      assert.ok(auditNurPazarAdPrices(plan.pinnedCommentBg, snap).valid, `${c.id} коментар`);
      assert.ok(plan.pinnedCommentBg.includes("9.00 €") && plan.pinnedCommentBg.includes("14.00 €"));
      assert.ok(!/\b10\.00 € \(19\.56/.test(plan.captionBg + plan.pinnedCommentBg), "стара цена 10.00 € (19.56 лв.)");
      for (const p of plan.products) {
        assert.equal(p.priceEur, snap.byType[p.type].priceEur, `${c.id}/${p.id} цена в кадъра`);
      }
    }
    console.log("✅ 4/7 Глас + описание + закачен коментар са с реалните цени за всяка кампания.");

    // 5. If the owner changes prices in the store, the ads follow automatically
    const changed: NurPazarPricingSnapshot = {
      ...snap,
      source: "live_site",
      byType: {
        perfume: { priceEur: 8.5, oldPriceEur: 10 },
        rug: { priceEur: 13, oldPriceEur: 15 },
      },
      byId: {},
    };
    const gift = await buildNurPazarHalalAdScriptPlan({ campaignId: "gift_combo", pricing: changed });
    assert.ok(gift.fullSpokenScriptBg.includes("осем евро и петдесет цента"), gift.fullSpokenScriptBg);
    assert.ok(gift.fullSpokenScriptBg.includes("тринадесет евро"));
    assert.ok(gift.pinnedCommentBg.includes("8.50 €") && gift.pinnedCommentBg.includes("13.00 €"));
    assert.ok(gift.campaign.topHeadlineBg.includes("13 €") && gift.campaign.topHeadlineBg.includes("8.50 €"));
    console.log("✅ 5/7 Нова цена в магазина → рекламата се обновява сама (глас, надписи, коментар).");

    // 6. TikTok auto-replies use the real prices
    for (const r of DEFAULT_SHOP_AUTO_REPLY_RULES) {
      const res = auditNurPazarAdPrices(`${r.labelBg}\n${r.replyTemplate}`, snap);
      assert.ok(res.valid, `авто-отговор ${r.id}: ${res.violations.join("; ")}`);
    }
    console.log("✅ 6/7 Автоматичните отговори в TikTok са с реалните цени.");

    // 7. Product Studio presets use the real prices
    for (const p of HALAL_PRODUCT_PRESETS) {
      const blob = [p.labelBg, p.badgeBg, p.defaultProductName, p.defaultPriceBgn].join("\n");
      const res = auditNurPazarAdPrices(blob.replace(/\(общо за двата\)/, ""), {
        ...snap,
        // combo total (rug + musk − promo) is an honest computed price for the gift preset
        byId: {
          ...snap.byId,
          __combo__: {
            id: "__combo__",
            type: "rug",
            priceEur: snap.byType.rug.priceEur + snap.byType.perfume.priceEur - snap.extraItemDiscountEur,
            oldPriceEur: snap.byType.rug.priceEur + snap.byType.perfume.priceEur - snap.extraItemDiscountEur,
          },
        },
      });
      assert.ok(res.valid, `Product Studio ${p.id}: ${res.violations.join("; ")}`);
    }
    console.log("✅ 7/7 Product Studio шаблоните са с реалните цени.");
    console.log("\n🎉 Всички ценови тестове минаха.");
  } finally {
    if (savedKey) process.env.GEMINI_API_KEY = savedKey;
  }
}

run().catch((err) => {
  console.error("❌", err);
  process.exit(1);
});
