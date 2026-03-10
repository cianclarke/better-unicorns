# Unicorn Sparkle Particle System

Create a TypeScript module that demonstrates the unicorn's magical sparkle particle system. The particles should appear near the horn, spiral outward, and rise upward with additive blending for a glowing effect.

## Capabilities { .capabilities }

### Render spiraling sparkle particles near the horn

The particle system consists of 100 particles positioned near the horn tip. Each frame the particles:

- Rise upward (Y position increases by 0.01 per frame) and reset to 0 when they exceed height 1.5
- Follow a spiral path in the XZ plane driven by accumulated time
- Rotate the entire particle group around the Y axis over time

Particle material properties:

- Vertex colors enabled so each particle can be individually colored (gold, pink, or purple tones)
- Additive blending for a glowing/luminous appearance
- Transparent with opacity 0.8
- Size attenuation enabled (particles appear smaller when far from camera)

- The particle system is positioned at (1.5, 3.3, 0) near the horn [@test](./test/particle-position.test.ts)
- Particle count is exactly 100 [@test](./test/particle-count.test.ts)
- After one animate call with deltaTime=0.1, particle Y positions have changed [@test](./test/particles-move.test.ts)
- Particles use additive blending [@test](./test/additive-blending.test.ts)

## Implementation

[@generates](./src/index.ts)

## Dependencies { .dependencies }

### unicorn-3d-renderer 1.0.0 { .dependency }

Browser-based 3D rendering engine for interactive unicorn models using Three.js. The procedural unicorn generator creates and animates 100 sparkle particles near the horn using BufferGeometry with position, color, and size attributes.

[@satisfied-by](unicorn-3d-renderer)
