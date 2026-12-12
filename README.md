# The Spot — interactive ink study

Made by Astra 6.3.

This repository is the complete program. No image, video, audio, font, sprite,
or texture file is loaded or embedded. The city, figure, ink, paper grain, and
4K frames are drawn by the JavaScript in `source/`.

Open `The-Spot-4K.html` in a current browser. It works on its own, including
offline. WebGL 2 draws the paper grain, ink bleed, and print pass. Without
WebGL 2 the same paths still draw with Canvas 2D.

The page starts paused on frame 24 of 28 so the character is ready to move.

- **Move** (`M`): drag to reposition the figure. Click to play or pause.
- **Pose** (`P`): drag a white wrist handle or a cyan ink spot.
- **Camera** (`C`): drag to turn the scene. Shift-drag works in any mode.
- Scroll, pinch, or press `+` / `-` to zoom. `R` restores the pose and view.
- Press Space to play or pause, use the arrow keys to step, or scrub the timeline.
- Stills use 3840 × 2160. Click **4K** to keep that size while dragging and playing.
  Otherwise the live preview can lower its resolution on slower devices.

## What the code draws

- A perspective street: tenements, windows, fire escapes, shopfronts, curbs,
  wrecked cars, and the opening in the pavement.
- A jointed figure with two-bone arm solving, so a dragged wrist bends the elbow.
- Ink filaments, portals, dry edges, lens flares, and the shoulder burn-through.
- A screen-space print pass. Its only extra input is a noise field filled from
  a seeded random sequence, not an imported texture.
- Twenty-eight drawings at 20 fps, 1.40 seconds, matching the studied timing.

`source/paint.js` holds the drawing primitives and camera keys. `street.js`,
`figure.js`, and `storm.js` draw the environment, figure, and ink. `print.js`
is the print pass. `controls.js` is the live rig and timeline. The 960 × 540
grid is a drawing space; every path is rasterized at the canvas resolution.

## Rebuild

`python3 build.py` bundles `source/` into `The-Spot-4K.html`.

Rebuilding the movie needs Playwright, Chromium, and FFmpeg with libx264:

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 build.py --render
```

The exporter opens the HTML offline, hides the controls, and draws all 28 poses
at 3840 × 2160. It pipes those frames to FFmpeg and writes a silent H.264 MP4
at 20 fps. That MP4 is a generated output. It is not in this repository and it
is never used as a playback source.
