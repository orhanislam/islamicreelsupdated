#!/usr/bin/env node
/**
 * Automated 100% FREE Hugging Face Static Space Deployer (Pure HTTPS Commit API)
 *
 * Creates/updates `<owner>/islamic-reels-studio` (`sdk: "static"`, $0 forever, 0 sleep)
 * via Hugging Face Hub's native NDJSON Commit API (`POST /api/spaces/<id>/commit/main`)
 * using `Authorization: Bearer <HF_TOKEN>` — zero git credential helper conflicts.
 */
import fs from "node:fs";
import path from "node:path";

async function main() {
  const token = String(process.env.HF_TOKEN || "").trim();
  if (!token) {
    console.error("❌ Missing HF_TOKEN environment variable.");
    process.exit(1);
  }

  const whoRes = await fetch("https://huggingface.co/api/whoami-v2", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!whoRes.ok) {
    console.error(`❌ Hugging Face authentication failed (HTTP ${whoRes.status}).`);
    process.exit(1);
  }
  const who = await whoRes.json();
  const defaultOwner = who.name;
  const targetRepo = String(process.env.HF_SPACE_REPO || `${defaultOwner}/islamic-reels-studio`).trim();
  const [owner, spaceName] = targetRepo.split("/");

  console.log(`🚀 Deploying FREE Static Control Panel to Hugging Face Space: ${owner}/${spaceName}...`);

  // 1. Ensure FREE Static Space exists
  const createRes = await fetch("https://huggingface.co/api/repos/create", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      type: "space",
      organization: owner.toLowerCase() !== String(defaultOwner || "").toLowerCase() ? owner : undefined,
      name: spaceName,
      sdk: "static",
      private: false,
    }),
  });

  if (createRes.ok) {
    console.log(`✅ Created FREE Hugging Face Static Space: https://huggingface.co/spaces/${owner}/${spaceName}`);
  } else if (createRes.status === 409) {
    console.log(`ℹ️ Space ${owner}/${spaceName} exists — uploading latest web panel...`);
  } else {
    const errTxt = await createRes.text().catch(() => "");
    throw new Error(`Space creation returned HTTP ${createRes.status}: ${errTxt.slice(0, 220)}`);
  }

  // 2. Upload README.md & index.html atomically via Hugging Face NDJSON Commit API
  const srcHtml = fs.readFileSync(
    path.resolve(process.cwd(), "scripts/hf-static-panel/index.html"),
    "utf-8",
  );
  const hfReadme = `---
title: Nur Islamic Reels Studio
emoji: 🕌
colorFrom: green
colorTo: yellow
sdk: static
pinned: false
---

# 🕌 Nur Islamic Reels — 24/7 Sabr 2D Cinema Cloud Panel ($0 / 16 GB RAM Engine)

Web control panel for the 24/7 Pure 2D @sabr.stories4 Minimalist Animation (1080×1920 @ 60fps, 100% Salafi Halal) Autopilot & Render Server.
`;

  const ndjsonLines = [
    JSON.stringify({
      key: "header",
      value: {
        summary: `Deploy Nur Islamic Reels Sabr 2D Cinema Control Panel (${new Date().toISOString()})`,
      },
    }),
    JSON.stringify({
      key: "file",
      value: {
        content: Buffer.from(hfReadme, "utf-8").toString("base64"),
        path: "README.md",
        encoding: "base64",
      },
    }),
    JSON.stringify({
      key: "file",
      value: {
        content: Buffer.from(srcHtml, "utf-8").toString("base64"),
        path: "index.html",
        encoding: "base64",
      },
    }),
  ].join("\n") + "\n";

  const commitRes = await fetch(
    `https://huggingface.co/api/spaces/${owner}/${spaceName}/commit/main`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/x-ndjson",
      },
      body: ndjsonLines,
    },
  );

  if (!commitRes.ok) {
    const errTxt = await commitRes.text().catch(() => "");
    throw new Error(`HF Commit API returned HTTP ${commitRes.status}: ${errTxt.slice(0, 260)}`);
  }

  const commitJson = await commitRes.json();
  const subdomain = `${owner}-${spaceName}`.toLowerCase().replace(/[^a-z0-9-]/g, "-");
  console.log(`✅ Uploaded commit: ${commitJson.commitOid || "OK"}`);
  console.log(`\n🎉 Web Control Panel is LIVE (100% Free, 0 Sleep)!`);
  console.log(`🔗 Hugging Face Space:    https://huggingface.co/spaces/${owner}/${spaceName}`);
  console.log(`🌐 Direct Phone/PC Link:  https://${subdomain}.static.hf.space`);
}

main().catch((err) => {
  console.error("❌ Deploy error:", err.message || err);
  process.exit(1);
});
