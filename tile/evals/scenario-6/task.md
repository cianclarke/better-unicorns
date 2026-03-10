# Render Performance Monitor

Create a TypeScript module that tracks rendering performance and recommends quality adjustments based on observed frame rates.

## Capabilities { .capabilities }

### Track frames-per-second with a rolling average

The performance monitor should be updated once per frame and maintain a rolling average over the last 60 frames.

- After 60 calls to the update method, getFPS() returns an integer reflecting the rolling average [@test](./test/fps-after-60-frames.test.ts)
- getFPS() returns an integer value (rounded) [@test](./test/fps-is-integer.test.ts)
- getFrameCount() returns the total number of frames processed since creation or last reset [@test](./test/frame-count.test.ts)

### Recommend quality settings based on FPS

Based on the current rolling average FPS, provide a recommended quality configuration:

- When FPS >= 55, recommend the high quality preset (shadowMapSize: 4096, antialias: true, pixelRatio capped at 2, maxLights: 3) [@test](./test/high-fps-quality.test.ts)
- When FPS is between 40 and 54, recommend the medium quality preset (shadowMapSize: 2048) [@test](./test/medium-fps-quality.test.ts)
- When FPS < 40, recommend the low quality preset (shadowMapSize: 1024, antialias: false, pixelRatio: 1, maxLights: 2) [@test](./test/low-fps-quality.test.ts)

### Detect when quality reduction is needed

- shouldReduceQuality() returns false when fewer than 30 frames have been collected (insufficient data) [@test](./test/insufficient-samples.test.ts)
- shouldReduceQuality() returns true when FPS drops below 30 after enough samples [@test](./test/should-reduce.test.ts)

### Reset collected data

- After reset(), getFrameCount() returns 0 and shouldReduceQuality() returns false [@test](./test/reset-clears-data.test.ts)

## Implementation

[@generates](./src/index.ts)

## Dependencies { .dependencies }

### unicorn-3d-renderer 1.0.0 { .dependency }

Browser-based 3D rendering engine for interactive unicorn models using Three.js. Provides a performance monitor class for FPS tracking and quality recommendations using a rolling frame-time window.

[@satisfied-by](unicorn-3d-renderer)
