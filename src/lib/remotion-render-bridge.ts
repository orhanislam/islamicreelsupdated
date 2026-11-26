import type { HerkRemotionEDL } from "./remotion-edl-director";

/**
 * Browser-safe server bridge that invokes the isolated `remotion/render-cli.mjs` process
 * to render true 3D Three.js + Flat 2D Silhouette + Herk Edit Kit 1080p videos.
 *
 * Uses ONLY dynamic Node imports inside the handler so TanStack Start / Vite client builds
 * never bundle Node built-ins or Chromium/Remotion packages.
 */
export async function renderRemotionVideoToMp4(params: {
  edl: HerkRemotionEDL;
  outputPath: string;
  timeoutMs?: number;
}): Promise<string | null> {
  const path = await import("path");
  const fs = (await import("fs")).promises;
  const os = await import("os");
  const { spawn } = await import("child_process");

  const remotionDir = path.resolve(process.cwd(), "remotion");
  const cliScript = path.join(remotionDir, "render-cli.mjs");

  const hasRemotion = await fs.access(cliScript).then(() => true).catch(() => false);
  if (!hasRemotion) {
    console.warn("[remotion-bridge] remotion/render-cli.mjs not found; falling back to Canvas renderer.");
    return null;
  }

  const edlTmpPath = path.join(os.tmpdir(), `remotion_edl_${Date.now()}_${Math.random().toString(36).slice(2)}.json`);
  await fs.writeFile(edlTmpPath, JSON.stringify(params.edl, null, 2), "utf-8");

  const timeoutMs = params.timeoutMs ?? 12 * 60 * 1000; // 12 min hard safety cap on 1 vCPU VPS

  try {
    await new Promise<void>((resolve, reject) => {
      const child = spawn(process.execPath, [cliScript, edlTmpPath, params.outputPath], {
        cwd: remotionDir,
        stdio: ["ignore", "pipe", "pipe"],
        env: { ...process.env },
      });

      let stderrTail = "";
      child.stdout?.on("data", (chunk: Buffer) => {
        const line = chunk.toString().trim();
        if (line) console.log(line);
      });
      child.stderr?.on("data", (chunk: Buffer) => {
        stderrTail = (stderrTail + chunk.toString()).slice(-1500);
      });

      const timer = setTimeout(() => {
        child.kill("SIGKILL");
        reject(new Error(`Remotion render timed out after ${Math.round(timeoutMs / 1000)}s`));
      }, timeoutMs);

      child.on("error", (err) => {
        clearTimeout(timer);
        reject(err);
      });

      child.on("close", (code) => {
        clearTimeout(timer);
        if (code === 0) resolve();
        else reject(new Error(`Remotion CLI exited with code ${code}: ${stderrTail}`));
      });
    });

    const stat = await fs.stat(params.outputPath).catch(() => null);
    if (!stat || stat.size < 20_000) {
      throw new Error("Remotion output MP4 is missing or too small.");
    }
    return params.outputPath;
  } catch (err) {
    console.warn("[remotion-bridge] Remotion render failed (will auto-fallback to Canvas):", err);
    return null;
  } finally {
    await fs.unlink(edlTmpPath).catch(() => {});
  }
}
