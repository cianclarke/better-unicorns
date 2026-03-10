# Render Loop Lifecycle Management

Create a TypeScript module that wraps a unicorn renderer and exposes controls to start, stop, and check the state of the rendering loop.

## Capabilities { .capabilities }

### Start the render loop

Begin the animation loop so the scene is continuously rendered.

- Calling start triggers the animation and begins rendering [@test](./test/start-renders.test.ts)
- Calling start when already running is a no-op (the loop is not restarted) [@test](./test/start-idempotent.test.ts)

### Stop the render loop

Halt the animation loop to freeze rendering and free up CPU/GPU resources.

- Calling stop after start halts the render loop [@test](./test/stop-halts.test.ts)
- After stopping, the loop can be started again cleanly [@test](./test/restart-after-stop.test.ts)

### Query active state

Check whether the render loop is currently running.

- Returns true when the loop is running, false when stopped [@test](./test/is-active.test.ts)

## Implementation

[@generates](./src/index.ts)

## Dependencies { .dependencies }

### unicorn-3d-renderer 1.0.0 { .dependency }

Browser-based 3D rendering engine for interactive unicorn models using Three.js. Provides the main renderer class with start(), stop() methods for animation loop control.

[@satisfied-by](unicorn-3d-renderer)
