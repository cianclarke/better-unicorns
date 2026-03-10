# Rendering Quality Preset Selection

Create a TypeScript module that selects and applies an appropriate rendering quality configuration based on device capabilities or a named preset.

## Capabilities { .capabilities }

### Select a quality preset by name

Retrieve a copy of a named quality configuration. Valid preset names are `'low'`, `'medium'`, and `'high'`.

Each preset defines: shadow map size, antialias flag, pixel ratio cap, and max active lights:

- `'low'` preset: shadowMapSize=1024, antialias=false, pixelRatio=1, maxLights=2 [@test](./test/low-preset.test.ts)
- `'medium'` preset: shadowMapSize=2048, antialias=true, maxLights=3 [@test](./test/medium-preset.test.ts)
- `'high'` preset: shadowMapSize=4096, antialias=true, maxLights=3 [@test](./test/high-preset.test.ts)
- Modifying the returned object does not affect the original preset (returns a copy) [@test](./test/preset-is-copy.test.ts)

### Auto-detect appropriate quality for current device

Select quality automatically based on detected device capabilities (mobile status and device memory).

- Returns a QualitySettings object when auto-detection is used [@test](./test/auto-returns-settings.test.ts)

### Navigate between quality levels

Given a current quality setting, retrieve the next lower or next higher quality level.

- From high (shadowMapSize=4096), the next lower is medium (shadowMapSize=2048) [@test](./test/next-lower-from-high.test.ts)
- From medium (shadowMapSize=2048), the next lower is low (shadowMapSize=1024) [@test](./test/next-lower-from-medium.test.ts)
- From low (shadowMapSize=1024), the next higher is medium (shadowMapSize=2048) [@test](./test/next-higher-from-low.test.ts)

## Implementation

[@generates](./src/index.ts)

## Dependencies { .dependencies }

### unicorn-3d-renderer 1.0.0 { .dependency }

Browser-based 3D rendering engine for interactive unicorn models using Three.js. Provides a static quality manager class with preset constants and utility methods for quality ladder navigation.

[@satisfied-by](unicorn-3d-renderer)
