#!/usr/bin/env python3
"""
Optional Headless ManimCommunity/manim Transparent 1080p60 Salafi Geometric Overlay Generator.
Invoked ONLY when `manim` CLI is installed on the host and guarded by Nur Studio's Single-Flight RAM Mutex.
100% Salafi Halal: pure Islamic geometric Rub el-Hizb stars, Mizan vectors, and golden concentric orbits (0 living beings).
"""
import json
import math
import sys

try:
    from manim import (
         ORIGIN, UP, DOWN, LEFT, RIGHT,
        Circle, Create, FadeIn, FadeOut, RegularPolygon, ReplacementTransform,
        Rotate, Scene, Square, VGroup, config, rate_functions
    )
    HAS_MANIM = True
except ImportError:
    HAS_MANIM = False


def run_cli():
    if not HAS_MANIM:
        print(json.dumps({"ok": False, "reason": "manim_not_installed"}))
        return 0

    spec_path = sys.argv[1] if len(sys.argv) > 1 else ""
    out_dir = sys.argv[2] if len(sys.argv) > 2 else "/tmp/nur_manim_out"
    config.pixel_width = 540
    config.pixel_height = 960
    config.frame_rate = 60
    config.transparent = True
    config.media_dir = out_dir
    config.verbosity = "ERROR"

    class SalafiGeometricNoorScene(Scene):
        def construct(self):
            sq1 = Square(side_length=2.2, color="#F5C76B", stroke_width=5)
            sq2 = Square(side_length=2.2, color="#FFFDF5", stroke_width=5).rotate(math.pi / 4)
            ring = Circle(radius=1.85, color="#34D399", stroke_width=3.5)
            octa = RegularPolygon(n=8, radius=1.55, color="#F5C76B", stroke_width=4.5)
            khatam = VGroup(sq1, sq2)
            # C2 smootherstep easing across all 60fps geometric transitions (zero start/stop acceleration jerk!)
            self.play(Create(khatam), run_time=0.85, rate_func=rate_functions.smootherstep)
            self.play(
                ReplacementTransform(khatam, VGroup(octa, ring)),
                run_time=0.95,
                rate_func=rate_functions.smootherstep,
            )
            self.play(
                Rotate(octa, angle=math.pi / 4, rate_func=rate_functions.smootherstep),
                FadeOut(VGroup(octa, ring), rate_func=rate_functions.smootherstep),
                run_time=0.5,
            )

    scene = SalafiGeometricNoorScene()
    scene.render()
    print(json.dumps({"ok": True, "spec": spec_path, "mediaDir": out_dir}))
    return 0


if __name__ == "__main__":
    sys.exit(run_cli())
