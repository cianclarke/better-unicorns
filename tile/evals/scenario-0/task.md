# Unicorn Renderer Setup

Create a TypeScript module that sets up and displays a 3D unicorn renderer inside a browser page.

## Capabilities { .capabilities }

### Initialize the renderer on a canvas element

Given an HTML canvas element, create a unicorn renderer that:

- Enables anti-aliasing and transparency (alpha channel)
- Enables soft shadow mapping
- Applies ACES filmic tone mapping with an exposure of 1.2
- Sets the renderer size to the full window dimensions
- Caps the pixel ratio at 2 to avoid excessive resolution on high-DPI displays
- Sets up a perspective camera positioned at (6, 4, 6) looking at the point (0, 1.5, 0)
- Creates a sky-blue scene background (#87ceeb) with matching distance fog
- Configures an orbital camera with damping (dampingFactor 0.05), distance limits of 3 to 15 units, and auto-rotation enabled at speed 2.0

- Auto-rotation is enabled by default when no second argument is passed [@test](./test/default-autorotate.test.ts)
- Auto-rotation can be disabled by passing `false` as the second argument [@test](./test/disable-autorotate.test.ts)
- The renderer pixel ratio is capped at 2 regardless of device pixel ratio [@test](./test/pixel-ratio-cap.test.ts)

## Implementation

[@generates](./src/index.ts)

## Dependencies { .dependencies }

### unicorn-3d-renderer 1.0.0 { .dependency }

Browser-based 3D rendering engine for interactive unicorn models using Three.js. Provides the main renderer class that accepts a canvas element and autoRotate flag.

[@satisfied-by](unicorn-3d-renderer)
