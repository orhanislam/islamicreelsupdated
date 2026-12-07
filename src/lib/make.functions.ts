import { createServerFn } from "@tanstack/react-start";
import {
  assertSafeExternalWebhookUrl,
  detectMediaMagicBytes,
  makeWebhookInputSchema,
} from "./api-security";
import { getStudioSubdirPath } from "./studio-storage";

export interface TriggerMakeWebhookInput {
  title: string;
  slides: string[];
  webhookUrl?: string;
}

export async function triggerMakeWebhookDirect(
  rawInput: TriggerMakeWebhookInput,
  options?: { skipDnsLookup?: boolean; publicOrigin?: string },
): Promise<{ success: boolean; status: number; slideUrls: string[] }> {
  const data = makeWebhookInputSchema.parse(rawInput);

  const resolvedWebhookRaw = String(
    data.webhookUrl ||
      (typeof process !== "undefined" ? process.env?.MAKE_WEBHOOK_URL : "") ||
      "",
  ).trim();

  if (!resolvedWebhookRaw) {
    throw new Error(
      "Липсва Make.com Webhook URL. Въведете валиден HTTPS адрес в настройките или задайте MAKE_WEBHOOK_URL в .env.",
    );
  }

  // Mandatory SSRF guard (blocks 127.0.0.1, 169.254.169.254, RFC1918, .internal, DNS rebinding)
  const safeWebhookUrl = await assertSafeExternalWebhookUrl(resolvedWebhookRaw, {
    skipDnsLookup: options?.skipDnsLookup,
  });

  const fsPromises = await import("node:fs/promises");
  const path = await import("node:path");
  const crypto = await import("node:crypto");

  const slidesDir = await getStudioSubdirPath("webhook_slides");
  const resolvedOrigin = String(
    options?.publicOrigin ||
      (typeof process !== "undefined"
        ? process.env?.SITE_URL || process.env?.PUBLIC_SITE_URL
        : "") ||
      "https://nur.studio",
  )
    .trim()
    .replace(/\/$/, "");

  const batchToken = `${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
  const slideUrls: string[] = [];

  for (let i = 0; i < data.slides.length; i++) {
    const rawSlide = data.slides[i]!;
    const base64Data = rawSlide.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, "").trim();
    const buffer = Buffer.from(base64Data, "base64");

    if (buffer.byteLength < 16 || buffer.byteLength > 16 * 1024 * 1024) {
      throw new Error(`Слайд #${i + 1} е с невалиден размер.`);
    }

    const sig = detectMediaMagicBytes(new Uint8Array(buffer.subarray(0, 16)));
    if (!sig || sig.kind !== "image") {
      throw new Error(
        `Слайд #${i + 1} не премина проверката за валидно изображение (Magic Bytes защита).`,
      );
    }

    const ext = sig.mimeType === "image/webp" ? "webp" : sig.mimeType === "image/jpeg" ? "jpg" : "png";
    const filename = `slide_${batchToken}_${i}.${ext}`;
    const destPath = path.join(slidesDir, filename);

    await fsPromises.writeFile(destPath, buffer);
    slideUrls.push(`${resolvedOrigin}/api/public/slide/${encodeURIComponent(filename)}`);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(safeWebhookUrl.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: data.title, images: slideUrls }),
      signal: controller.signal,
    });
    return { success: res.ok, status: res.status, slideUrls };
  } catch (e: any) {
    throw new Error("Грешка при връзката с Make.com: " + (e?.message || String(e)));
  } finally {
    clearTimeout(timeout);
  }
}

export const triggerMakeWebhook = createServerFn({ method: "POST" })
  .validator((input: TriggerMakeWebhookInput) => makeWebhookInputSchema.parse(input))
  .handler(async ({ data }) => {
    return await triggerMakeWebhookDirect(data);
  });
