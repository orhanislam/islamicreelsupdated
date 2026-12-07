// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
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
      external: ["fluent-ffmpeg", "@ffmpeg-installer/ffmpeg"]
    }
  } as any
});
