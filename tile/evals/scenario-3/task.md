# Unicorn Animation Frame Update

Create a TypeScript module that drives the unicorn's per-frame animations by supplying elapsed time (delta time) each frame.

## Capabilities { .capabilities }

### Animate the unicorn model each frame

The unicorn model supports time-based animations driven by a delta time value in seconds:

- The unicorn group bobs vertically with a sinusoidal motion based on accumulated time
- The three tail segments (named `tail0`, `tail1`, `tail2`) sway using phase-offset sine waves, each with a base rotation plus a time-dependent component
- Particles spiral and rise upward, resetting when they exceed a height threshold
- The particle system rotates around the Y axis over time

- Passing deltaTime=0.016 (approx 60fps) accumulates time and moves the unicorn [@test](./test/animates-at-60fps.test.ts)
- Calling animate multiple times accumulates time progressively [@test](./test/time-accumulates.test.ts)
- The animate method accepts a numeric deltaTime in seconds [@test](./test/accepts-delta.test.ts)

## Implementation

[@generates](./src/index.ts)

## Dependencies { .dependencies }

### unicorn-3d-renderer 1.0.0 { .dependency }

Browser-based 3D rendering engine for interactive unicorn models using Three.js. The procedural unicorn generator exposes an animate(deltaTime) method that drives bobbing, tail sway, and particle animations.

[@satisfied-by](unicorn-3d-renderer)
