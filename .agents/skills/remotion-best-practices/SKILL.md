---
name: remotion-best-practices
description: Official Remotion v4 + @remotion/three best practices for deterministic, frame-accurate 9:16 Islamic Reels Studio video compositions.
---

# Remotion v4 Best Practices (Islamic Reels Studio)

1. **Deterministic Frame-Driven Animation ONLY:**
   - Always derive all motion from `useCurrentFrame()` and `useVideoConfig()` (`fps`, `width`, `height`, `durationInFrames`).
   - NEVER use `useFrame()` from `@react-three/fiber` or `requestAnimationFrame` / `Date.now()` / CSS `transition` or `animation` — Remotion renders frames out-of-order and in parallel.
2. **Smooth Physics & Interpolation:**
   - Use `spring({ frame, fps, config: { damping: 16, stiffness: 120, mass: 0.9 } })` for entrances, cards, and 2D character limb arcs.
   - Always pass `{ extrapolateLeft: "clamp", extrapolateRight: "clamp" }` to `interpolate()`.
3. **3D Scenes with `@remotion/three`:**
   - Wrap Three.js meshes in `<ThreeCanvas width={width} height={height}>` with explicit `camera={{ fov: 45, near: 0.1, far: 200 }}`.
   - Keep geometry counts modest (low-poly architectural arches, extruded pillars, instanced particles) so SwiftShader (`--gl=swangle`) renders fast on CPU-only Linux servers.
4. **Low-Memory Linux Server Rendering:**
   - Always pass `concurrency: 1`, `chromiumOptions: { gl: "swangle", disableWebSecurity: false }`, and `offthreadVideoCacheSizeInBytes: 64 * 1024 * 1024` when rendering on 2GB RAM + 4GB Swap VPS servers.
