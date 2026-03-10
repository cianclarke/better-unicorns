# Camera Controller with Movement Constraints

Create a TypeScript module that configures a camera controller for viewing a 3D unicorn model. The camera should allow orbital movement but enforce constraints to keep the view focused and prevent disorienting angles.

## Capabilities { .capabilities }

### Configure orbital camera with movement constraints

Set up an orbital camera controller that:

- Allows zoom between a minimum of 3 units and a maximum of 15 units from the target
- Restricts vertical rotation (polar angle) to between 10 and 85 degrees — preventing the camera from going directly overhead or flipping below the ground
- Disables panning to keep the unicorn centered in view
- Enables camera movement damping for smooth, inertia-like motion

- Zoom out beyond 15 units is prevented [@test](./test/max-distance.test.ts)
- Zoom in closer than 3 units is prevented [@test](./test/min-distance.test.ts)
- Panning is disabled [@test](./test/no-pan.test.ts)
- Damping is enabled [@test](./test/damping-enabled.test.ts)

### Enable and disable auto-rotation

The camera can optionally orbit the model automatically.

- Auto-rotation can be enabled and disabled independently of the constraint setup [@test](./test/autorotate-toggle.test.ts)

### Reset camera to default position

Restore the camera to the initial position and look target recorded at construction time.

- After calling reset, the camera returns to its default position [@test](./test/camera-reset.test.ts)

## Implementation

[@generates](./src/index.ts)

## Dependencies { .dependencies }

### unicorn-3d-renderer 1.0.0 { .dependency }

Browser-based 3D rendering engine for interactive unicorn models using Three.js. Provides a camera controller class that wraps OrbitControls with predefined constraints for the unicorn viewer.

[@satisfied-by](unicorn-3d-renderer)
