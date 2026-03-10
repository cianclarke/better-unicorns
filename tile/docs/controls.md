# Controls

Camera and interaction management for the unicorn renderer.

## Import

```typescript
import { CameraController, InteractionManager } from 'unicorn-3d-renderer/src/controls';
// Or individually:
import { CameraController } from 'unicorn-3d-renderer/src/controls/CameraController';
import { InteractionManager } from 'unicorn-3d-renderer/src/controls/InteractionManager';
```

## CameraController

Wraps Three.js `OrbitControls` with pre-configured constraints suitable for viewing a unicorn model. Stores the default camera position on construction for reset functionality.

### Constructor

```typescript { .api }
/**
 * @param camera - Three.js camera to control
 * @param domElement - DOM element to attach mouse/touch listeners to
 */
constructor(camera: THREE.Camera, domElement: HTMLElement)
```

**Constraints applied automatically:**
- `minDistance`: 3 units
- `maxDistance`: 15 units
- `minPolarAngle`: 10° (prevent looking from below)
- `maxPolarAngle`: 85° (prevent camera flip)
- `enableZoom`: true
- `enableRotate`: true
- `enablePan`: false (disabled to keep focus on model)
- Damping enabled by default with `dampingFactor: 0.08`

### Methods

```typescript { .api }
/**
 * Enable or disable smooth camera damping (inertia).
 * When enabled, dampingFactor is set to 0.08.
 * @param enabled - Whether to enable damping
 */
enableDamping(enabled: boolean): void;

/**
 * Enable or disable automatic camera orbit rotation.
 * When enabled, autoRotateSpeed is set to 0.5.
 * @param enabled - Whether to enable auto-rotation
 */
setAutoRotate(enabled: boolean): void;

/**
 * Reset camera to the position and target stored at construction time.
 */
reset(): void;

/**
 * Update controls — must be called each frame when damping is enabled.
 */
update(): void;

/**
 * Get the underlying OrbitControls instance for advanced configuration.
 * @returns The OrbitControls instance
 */
getControls(): OrbitControls;

/**
 * Remove event listeners and clean up resources.
 */
dispose(): void;
```

### Usage Example

```typescript
import * as THREE from 'three';
import { CameraController } from 'unicorn-3d-renderer/src/controls/CameraController';

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(6, 4, 6);

const canvas = document.querySelector('canvas')!;
const cameraController = new CameraController(camera, canvas);

// Enable auto-rotate
cameraController.setAutoRotate(true);

// In render loop (required for damping)
function animate() {
  requestAnimationFrame(animate);
  cameraController.update();
  renderer.render(scene, camera);
}

// On button click
document.getElementById('reset')!.addEventListener('click', () => {
  cameraController.reset();
});

// Cleanup
cameraController.dispose();
```

---

## InteractionManager

Handles mouse and touch input with event delegation and built-in pinch-to-zoom gesture detection. Emits normalized events for both desktop and mobile.

### Constructor

```typescript { .api }
/**
 * Attaches mouse and touch event listeners to the provided element.
 * Right-click context menu is automatically suppressed.
 * @param domElement - The element to listen for events on
 */
constructor(domElement: HTMLElement)
```

### Methods

```typescript { .api }
/**
 * Register a handler for a named event.
 * Multiple handlers can be registered for the same event.
 * @param event - Event name (see Events section below)
 * @param handler - Callback function receiving event data
 */
on(event: string, handler: Function): void;

/**
 * Unregister a previously registered handler.
 * @param event - Event name
 * @param handler - The exact handler function reference to remove
 */
off(event: string, handler: Function): void;

/**
 * Check if a touch gesture is currently in progress.
 * @returns true if currently handling touch input
 */
isTouchActive(): boolean;

/**
 * Remove all event listeners and clear all handlers.
 * Call when removing the element from the DOM.
 */
dispose(): void;
```

### Events

```typescript { .api }
// Mouse events
interface MouseEventData {
  x: number;          // clientX
  y: number;          // clientY
  button: number;     // 0=left, 1=middle, 2=right
  originalEvent: MouseEvent;
}

interface MouseMoveData {
  x: number;
  y: number;
  movementX: number;  // pixel delta X since last move
  movementY: number;  // pixel delta Y since last move
  originalEvent: MouseEvent;
}

interface WheelEventData {
  deltaY: number;     // vertical scroll delta
  deltaX: number;     // horizontal scroll delta
  originalEvent: WheelEvent;
}

// Touch events
interface TouchEventData {
  x: number;          // clientX of primary touch
  y: number;          // clientY of primary touch
  touchCount: number; // current number of active touches
  originalEvent: TouchEvent;
}

// Pinch gesture events (2-finger)
interface PinchStartData {
  distance: number;   // initial distance between touch points in pixels
  originalEvent: TouchEvent;
}

interface PinchMoveData {
  distance: number;   // current distance between touch points
  delta: number;      // change in distance since last pinch event
  scale: number;      // ratio of current distance to initial distance
  originalEvent: TouchEvent;
}

interface PinchEndData {
  originalEvent: TouchEvent;
}
```

**Event names:**
- `'mousedown'` → `MouseEventData`
- `'mousemove'` → `MouseMoveData`
- `'mouseup'` → `MouseEventData`
- `'wheel'` → `WheelEventData`
- `'touchstart'` → `TouchEventData` (single touch only; pinch start fires `pinchstart`)
- `'touchmove'` → `TouchEventData` (single touch only; pinch fires `pinchmove`)
- `'touchend'` → `{touchCount: number, originalEvent: TouchEvent}`
- `'pinchstart'` → `PinchStartData`
- `'pinchmove'` → `PinchMoveData`
- `'pinchend'` → `PinchEndData`

### Usage Example

```typescript
import { InteractionManager } from 'unicorn-3d-renderer/src/controls/InteractionManager';

const canvas = document.querySelector('canvas')!;
const manager = new InteractionManager(canvas);

// Listen for drag to rotate
let isDragging = false;
manager.on('mousedown', () => { isDragging = true; });
manager.on('mouseup', () => { isDragging = false; });
manager.on('mousemove', (data) => {
  if (isDragging) {
    console.log('Drag delta:', data.movementX, data.movementY);
  }
});

// Listen for pinch zoom
manager.on('pinchmove', (data) => {
  console.log('Pinch scale:', data.scale); // >1 = zoom in, <1 = zoom out
});

// Remove specific listener
const wheelHandler = (data) => console.log('Scroll:', data.deltaY);
manager.on('wheel', wheelHandler);
manager.off('wheel', wheelHandler);

// Cleanup
manager.dispose();
```
