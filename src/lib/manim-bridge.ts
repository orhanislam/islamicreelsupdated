import { acquireHeavyResourceSlot } from "./fortress-guards";

export interface ManimAvailabilityReport {
  installed: boolean;
  version: string | null;
  engineMode: "manim_community_cli" | "native_manim_ts_skia";
}

let cachedManimCheck: ManimAvailabilityReport | null = null;

/**
 * Checks whether Python `ManimCommunity/manim` is installed on the host.
 * When absent (default on 2GB RAM VPS), Nur Studio seamlessly runs its zero-RAM
 * 60fps `Manim-in-TypeScript` engine (`flubber` + `roughjs` + `d3` + Skia `Path2D`)!
 */
export async function checkManimAvailabilityDirect(): Promise<ManimAvailabilityReport> {
  if (cachedManimCheck) return cachedManimCheck;
  if (typeof window !== "undefined") {
    return { installed: false, version: null, engineMode: "native_manim_ts_skia" };
  }
  try {
    const { execFile } = await import("node:child_process");
    const { promisify } = await import("node:util");
    const execFileAsync = promisify(execFile);
    for (const pyBin of ["python3", "python"]) {
      try {
        const { stdout } = await execFileAsync(
          pyBin,
          ["-c", "import manim; print(getattr(manim, '__version__', 'installed'))"],
          { timeout: 3500 },
        );
        const ver = String(stdout || "").trim();
        if (ver) {
          cachedManimCheck = {
            installed: true,
            version: ver,
            engineMode: "manim_community_cli",
          };
          return cachedManimCheck;
        }
      } catch {}
    }
  } catch {}

  cachedManimCheck = {
    installed: false,
    version: null,
    engineMode: "native_manim_ts_skia",
  };
  return cachedManimCheck;
}

export async function renderOptionalManimGeometricClip(
  specJsonPath: string,
  outDir: string,
): Promise<{ ok: boolean; mediaDir?: string; usedNativeFallback: boolean }> {
  const avail = await checkManimAvailabilityDirect();
  if (!avail.installed) {
    return { ok: true, usedNativeFallback: true };
  }
  const release = await acquireHeavyResourceSlot("blender_cycles", "manim-overlay", 90_000);
  try {
    const { execFile } = await import("node:child_process");
    const { promisify } = await import("node:util");
    const path = await import("node:path");
    const execFileAsync = promisify(execFile);
    const scriptPath = path.resolve(process.cwd(), "scripts", "manim_salafi_overlays.py");
    await execFileAsync("python3", [scriptPath, specJsonPath, outDir], { timeout: 60_000 });
    return { ok: true, mediaDir: outDir, usedNativeFallback: false };
  } catch {
    return { ok: true, usedNativeFallback: true };
  } finally {
    release();
  }
}
