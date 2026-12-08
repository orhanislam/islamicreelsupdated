#!/usr/bin/env node
/**
 * Automated Hugging Face Docker Space Provisioner & Clean Snapshot Deployer
 *
 * - Creates `<owner>/islamic-reels-studio` Docker Space (port 7860) if not yet present.
 * - Stages tracked files into a clean temporary git tree (excluding >10MB local snapshots
 *   like `downloaded_jobs.json` and legacy VPS SSH scripts so Hugging Face pre-receive hooks pass cleanly).
 * - Never prints or logs `HF_TOKEN`.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const EXCLUDED_PATHS = new Set([
  "downloaded_jobs.json",
  "deploy.cjs",
  "deploy-node.cjs",
  "deploy-clouding.ps1",
  "fetch-logs.cjs",
  "get-logs.cjs",
  "viral_samples_output.txt",
  "temp.txt",
  "test_hex.txt",
  "scratch-debug.js",
  "test-render.cjs",
]);

const EXCLUDED_PREFIXES = ["tiktok_output/", ".git/", "node_modules/", ".output/", "remotion/node_modules/"];

async function main() {
  const token = String(process.env.HF_TOKEN || "").trim();
  if (!token) {
    console.error("❌ Missing HF_TOKEN environment variable.");
    process.exit(1);
  }

  // 1. Identify Hugging Face account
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
  const isPrivate = String(process.env.HF_SPACE_PRIVATE || "false").toLowerCase() === "true";

  console.log(`🚀 Deploying to Hugging Face Space: ${owner}/${spaceName} (private=${isPrivate})...`);

  // 2. Ensure Docker Space exists on Hugging Face Hub
  const createRes = await fetch("https://huggingface.co/api/repos/create", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      type: "space",
      organization: owner !== defaultOwner ? owner : undefined,
      name: spaceName,
      sdk: "docker",
      private: isPrivate,
    }),
  });

  if (createRes.ok) {
    console.log(`✅ Created new Hugging Face Docker Space: https://huggingface.co/spaces/${owner}/${spaceName}`);
  } else if (createRes.status === 409) {
    console.log(`ℹ️ Space ${owner}/${spaceName} already exists — pushing updated build...`);
  } else {
    const errTxt = await createRes.text().catch(() => "");
    console.warn(`⚠️ Space create check returned HTTP ${createRes.status}: ${errTxt.slice(0, 200)}`);
  }

  // 3. Stage clean files into ephemeral directory
  const repoRoot = process.cwd();
  const stageDir = fs.mkdtempSync(path.join(os.tmpdir(), "hf_space_stage_"));

  try {
    const rawTracked = execFileSync("git", ["ls-files", "-z"], { cwd: repoRoot }).toString("utf-8");
    const trackedFiles = rawTracked.split("\0").filter(Boolean);
    const extraCandidates = ["Dockerfile", ".dockerignore", "scripts/hf-entrypoint.sh", "scripts/deploy-huggingface.mjs"];
    const allFiles = Array.from(new Set([...trackedFiles, ...extraCandidates]));

    let copiedCount = 0;
    for (const rel of allFiles) {
      if (EXCLUDED_PATHS.has(rel)) continue;
      if (EXCLUDED_PREFIXES.some((p) => rel.startsWith(p))) continue;
      const srcPath = path.join(repoRoot, rel);
      if (!fs.existsSync(srcPath)) continue;
      const st = fs.statSync(srcPath);
      if (!st.isFile() || st.size > 9 * 1024 * 1024) continue;

      const dstPath = path.join(stageDir, rel);
      fs.mkdirSync(path.dirname(dstPath), { recursive: true });
      fs.copyFileSync(srcPath, dstPath);
      copiedCount++;
    }

    // Write Hugging Face Spaces README frontmatter
    const hfReadme = `---
title: Nur Islamic Reels Studio
emoji: 🕌
colorFrom: green
colorTo: yellow
sdk: docker
app_port: 7860
pinned: false
---

# 🕌 Nur Islamic Reels Studio — 24/7 Kids-Cinema & 3D Salafi Halal Shaykh Engine

Autonomous 1080×1920 @ 60fps Islamic short-form video studio with Kids-Cinema painted worlds, 3D Salafi Halal Shaykh story layer, Bulgarian TTS narration, and 24/7 Autopilot scheduling.
`;
    fs.writeFileSync(path.join(stageDir, "README.md"), hfReadme, "utf-8");
    console.log(`📦 Staged ${copiedCount} clean project files (<10MB each).`);

    // 4. Initialize clean single-commit repo & push securely using Bearer header via git config
    execFileSync("git", ["init", "-b", "main"], { cwd: stageDir, stdio: "ignore" });
    execFileSync("git", ["config", "user.name", "Nur Studio Deployer"], { cwd: stageDir, stdio: "ignore" });
    execFileSync("git", ["config", "user.email", "deploy@nur.studio"], { cwd: stageDir, stdio: "ignore" });
    execFileSync("git", ["add", "-A"], { cwd: stageDir, stdio: "ignore" });
    execFileSync(
      "git",
      ["commit", "-m", `Deploy Nur Islamic Reels Studio (${new Date().toISOString()})`],
      { cwd: stageDir, stdio: "ignore" },
    );

    const remoteUrl = `https://huggingface.co/spaces/${owner}/${spaceName}`;
    try {
      execFileSync(
        "git",
        [
          "-c",
          `http.extraHeader=Authorization: Bearer ${token}`,
          "push",
          "--force",
          remoteUrl,
          "main:main",
        ],
        { cwd: stageDir, stdio: ["ignore", "pipe", "pipe"] },
      );
    } catch (pushErr) {
      const safeMsg = String(pushErr?.stderr?.toString?.() || pushErr?.message || "Git push failed")
        .replaceAll(token, "***REDACTED***");
      throw new Error(safeMsg);
    }

    const subdomain = `${owner}-${spaceName}`.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    console.log(`\n🎉 Successfully pushed to Hugging Face Spaces!`);
    console.log(`🔗 Space Dashboard & Build Logs: https://huggingface.co/spaces/${owner}/${spaceName}`);
    console.log(`🌐 Direct Studio App URL:        https://${subdomain}.hf.space`);
  } finally {
    fs.rmSync(stageDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error("❌ Deploy error:", err.message || err);
  process.exit(1);
});
