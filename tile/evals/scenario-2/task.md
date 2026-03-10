# Unicorn Horn Color with Glow Effect

Create a TypeScript module that allows users to change the horn color of a unicorn renderer. Unlike other parts, the horn must emit a glow that matches its base color.

## Capabilities { .capabilities }

### Set horn color with emissive glow

Change the horn's color so that:

- The base color of the horn material is updated to the provided color string
- The emissive (glow) color is also set to the same color
- The emissive intensity is set to 0.3 so the glow is subtle

- Setting the horn color to `'#ff0000'` causes both the base and emissive colors to reflect red [@test](./test/red-horn.test.ts)
- Setting the horn color to `'#00ff00'` causes both the base and emissive colors to reflect green [@test](./test/green-horn.test.ts)
- The emissive intensity after any color change is 0.3 [@test](./test/emissive-intensity.test.ts)

### Set body, mane, and tail colors

In addition to the horn, the renderer supports changing other part colors. These do not use emissive effects.

- Setting the body color updates the body material's color [@test](./test/body-color.test.ts)

## Implementation

[@generates](./src/index.ts)

## Dependencies { .dependencies }

### unicorn-3d-renderer 1.0.0 { .dependency }

Browser-based 3D rendering engine for interactive unicorn models using Three.js. Provides methods to set colors for body, mane, horn, and tail parts individually.

[@satisfied-by](unicorn-3d-renderer)
