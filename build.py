"""Bundle the source. Optional --render uses only the resulting HTML as input."""

import argparse
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "source"
HTML = ROOT / "The-Spot-4K.html"
MP4 = ROOT / "The-Spot-4K.mp4"


def bundle():
    names = ["paint", "street", "figure", "storm", "print", "controls"]
    script = "\n\n".join(f"// ----- {name} -----\n" + (SRC / f"{name}.js").read_text()
                         for name in names)
    doc = (SRC / "stage.html").read_text().replace("/* BUNDLE */", script)
    HTML.write_text(doc)
    print(f"Standalone HTML: {HTML} ({len(doc):,} characters)", flush=True)


def draw(proof=None):
    from playwright.sync_api import sync_playwright

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(args=["--force-color-profile=srgb"])
        w, h = (960, 540) if proof else (3840, 2160)
        page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=1,
                                offline=True)
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.goto(HTML.as_uri() + "#render")
        if errors:
            raise RuntimeError(errors)
        count, fps, effect, assets = page.evaluate("""[
            ink.frames, ink.fps, ink.printEffect, performance.getEntriesByType('resource').length
        ]""")
        if not effect or assets:
            raise RuntimeError(f"Expected procedural print pass with no assets: {effect=}, {assets=}")
        print(f"Browser offline; 0 assets. {count} drawings at {fps} fps.", flush=True)
        if proof:
            proof.mkdir(exist_ok=True, parents=True)
            page.evaluate("() => { scene.width=1920; scene.height=1080 }")
            for frame in range(count):
                page.evaluate("frame => ink.seek(frame)", frame)
                page.screenshot(path=proof / f"{frame:02}.png")
        else:
            assert page.locator("canvas").bounding_box() == dict(x=0, y=0, width=w, height=h)
            assert page.evaluate("[scene.width, scene.height]") == [3840, 2160]
            cmd = [
                "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
                "-f", "image2pipe", "-framerate", str(fps), "-c:v", "png", "-i", "pipe:0",
                "-vf", "scale=out_color_matrix=bt709:flags=area+accurate_rnd+full_chroma_inp",
                "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "slow", "-crf", "12",
                "-profile:v", "high", "-level:v", "5.1", "-maxrate", "200M", "-bufsize", "200M",
                "-movflags", "+faststart", "-an", MP4,
            ]
            with subprocess.Popen(cmd, stdin=subprocess.PIPE) as encoder:
                for frame in range(count):
                    page.evaluate("frame => ink.seek(frame)", frame)
                    encoder.stdin.write(page.screenshot(type="png"))
                    if frame % 4 == 3:
                        print(f"Rendered {frame+1}/{count} at 3840 × 2160", flush=True)
            if encoder.returncode:
                raise RuntimeError(f"FFmpeg failed: {encoder.returncode}")
            print(f"4K movie: {MP4}", flush=True)
        if page.evaluate("performance.getEntriesByType('resource').length"):
            raise RuntimeError("Unexpected asset loaded during playback")
        browser.close()
        if errors:
            raise RuntimeError(errors)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    action = cli.add_mutually_exclusive_group()
    action.add_argument("--render", action="store_true", help="Render native UHD from the standalone HTML")
    action.add_argument("--proof", type=Path, help="Save a low-resolution proof set for visual review")
    args = cli.parse_args()
    bundle()
    if args.render or args.proof:
        draw(args.proof)
