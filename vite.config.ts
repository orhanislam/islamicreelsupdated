// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

function serverNativeClientStubPlugin() {
  const virtualId = "\0virtual:server-native-stub";
  return {
    name: "nur:server-native-client-stub",
    enforce: "pre" as const,
    resolveId(id: string, _importer?: string, options?: { ssr?: boolean }) {
      const envName = (this as any)?.environment?.name;
      const isClientEnv = envName ? envName === "client" : !options?.ssr;
      if (!isClientEnv) return null;
      if (
        id === "@napi-rs/canvas" ||
        id.startsWith("@napi-rs/canvas-") ||
        id === "sharp" ||
        id.startsWith("@img/sharp-") ||
        id === "ssh2" ||
        id === "cpu-features" ||
        id === "fluent-ffmpeg" ||
        id === "@ffmpeg-installer/ffmpeg" ||
        id === "@ffprobe-installer/ffprobe" ||
        id.endsWith(".node")
      ) {
        return virtualId;
      }
      return null;
    },
    load(id: string) {
      if (id === virtualId) {
        return `
export const createCanvas = () => { throw new Error("Server-only native module"); };
export const loadImage = async () => { throw new Error("Server-only native module"); };
export const GlobalFonts = { registerFromPath: () => {}, families: [] };
export const Path2D = class {};
export const ImageData = class {};
export default { createCanvas, loadImage, GlobalFonts, Path2D, ImageData };
`;
      }
      return null;
    },
  };
}

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  plugins: [serverNativeClientStubPlugin()],
  vite: {
    ssr: {
      external: [
        "fluent-ffmpeg",
        "@ffmpeg-installer/ffmpeg",
        "@napi-rs/canvas",
        "@napi-rs/canvas-linux-x64-gnu",
        "sharp",
        "@img/sharp-linux-x64",
        "ssh2",
      ],
    },
    environments: {
      client: {
        build: {
          chunkSizeWarningLimit: 900,
          rollupOptions: {
            output: {
              manualChunks(id: string) {
                if (!id.includes("node_modules")) return undefined;
                if (id.includes("jszip")) return "vendor-zip";
                if (id.includes("recharts") || id.includes("d3-")) return "vendor-charts";
                if (id.includes("framer-motion") || id.includes("gsap")) return "vendor-motion";
                if (id.includes("@radix-ui/")) return "vendor-radix";
                if (id.includes("lucide-react")) return "vendor-icons";
                return undefined;
              },
            },
          },
        },
      },
    },
  },
  // Override lovable's cloudflare preset for server-side video rendering
  nitro: {
    preset: "node-server",
    externals: {
      external: [
        "fluent-ffmpeg",
        "@ffmpeg-installer/ffmpeg",
        "@napi-rs/canvas",
        "@napi-rs/canvas-linux-x64-gnu",
        "sharp",
        "@img/sharp-linux-x64",
        "ssh2",
      ],
    },
  } as any,
});
